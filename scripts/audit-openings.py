"""Independent replay. Run with Python 3 and chess 1.11.2, outside the JS application."""
import csv
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import chess

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "src/infrastructure/eco-data.json").read_text())
NODES = DATA["nodes"]
ENGINE = json.loads((ROOT / "catalog/engine.json").read_text())
revision = (ROOT / "catalog/revision").read_text().strip()
source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "catalog" / revision
assert revision == DATA["commit"] == ENGINE["commit"]
if not __debug__:
    raise RuntimeError("Assertions are required")


def play(board, san):
    move = board.parse_san(san)
    assert board.is_legal(move) and board.san(move) == san, (board.fen(), san)
    board.push(move)
    assert board.is_valid()
    return move.uci()


def check():
    lookup = {(row[1][0].lower(), row[4]): row for row in DATA["rows"]}
    assert len(lookup) == len(DATA["rows"])
    assert NODES[0][3] == chess.Board().fen()
    report = dict(revision=revision, rules=chess.__version__, files={}, sequences=0, plies=0)
    visited = set()
    rows = []
    for letter in "abcde":
        name = letter + ".tsv"
        path = source / name
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        assert digest == DATA["manifest"][name]
        report["files"][name] = digest
        with path.open(encoding="utf-8") as stream:
            reader = csv.reader(stream, delimiter="\t", quoting=csv.QUOTE_NONE)
            assert next(reader) == ["eco", "name", "pgn"]
            for number, row in enumerate(reader, 2):
                ident, eco, opening, pgn, _, node = lookup.pop((letter, number))
                assert [eco, opening, pgn] == row, ident
                moves = re.sub(r"\d+\.\s*", "", pgn).split()
                ancestors = []
                while node:
                    visited.add(node)
                    ancestors.append(node)
                    node = NODES[node][0]
                assert len(ancestors) == len(moves)
                board = chess.Board()
                corrections = []
                for san, i in zip(moves, reversed(ancestors)):
                    flag = ENGINE["flagged"].get(str(i))
                    if flag:
                        label = str(board.fullmove_number) + ("." if board.turn else "...")
                        corrections.append(f"{label}{san} → {label}{flag[0]}")
                    _, stored, uci, fen = NODES[i]
                    assert san == stored and play(board, san) == uci, (ident, san)
                    assert board.fen() == fen, (ident, san, board.fen(), fen)
                    report["plies"] += 1
                rows.append([name, number, eco, opening, pgn, len(moves), "Sí", " | ".join(corrections)])
                report["sequences"] += 1
    assert not lookup and visited == set(range(1, len(NODES)))
    report["prefixes"] = len(visited)
    report["sequencesWithCorrections"] = sum(bool(row[-1]) for row in rows)
    best = ENGINE["general"]
    assert len(ENGINE["positions"]) == len(NODES)
    assert set(map(int, best)) == set(ENGINE["positions"])
    for i, key in enumerate(ENGINE["positions"]):
        board = chess.Board(NODES[i][3])
        canonical = chess.Board(NODES[key][3])
        assert board.fen().split()[:4] == canonical.fen().split()[:4]
        _, san = best[str(key)]
        if san:
            play(board, san)
        else:
            assert board.is_game_over()
    report["enginePositions"] = len(best)
    for child, (san, _, _) in ENGINE["flagged"].items():
        parent, original, _, _ = NODES[int(child)]
        assert original != san
        play(chess.Board(NODES[parent][3]), san)
    report["corrections"] = len(ENGINE["flagged"])
    for position, line in ENGINE["principal"].items():
        board = chess.Board(NODES[int(position)][3])
        for san in line:
            play(board, san)
    report["principalVariations"] = len(ENGINE["principal"])
    extra = json.loads((ROOT / "catalog/practice-replies.json").read_text())["replies"]
    answers = 0
    for fen, variations in extra.items():
        assert len({v[0] for v in variations}) == len(variations) >= 2
        for rival, *solutions in variations:
            board = chess.Board(fen)
            play(board, rival)
            assert solutions
            for san in solutions:
                play(board.copy(), san)
                answers += 1
    report.update(extraPositions=len(extra), extraAnswers=answers)
    # Explicitly include local lessons outside the five tables.
    local = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        'import {courses} from "./src/domain/courses.ts";'
        'import {examples} from "./src/infrastructure/eco.ts";'
        'import {londonLines} from "./src/domain/london.ts";'
        'console.log(JSON.stringify([...courses,...examples,...londonLines].map(l=>l.moves)))',
    ], cwd=ROOT))
    for moves in local:
        board = chess.Board()
        for san in moves:
            play(board, san)
    report["localLessons"] = len(local)
    if len(sys.argv) > 2:
        with Path(sys.argv[2]).open("x", newline="", encoding="utf-8-sig") as stream:
            out = csv.writer(stream)
            out.writerow(["Archivo", "Fila", "ECO", "Nombre oficial", "Línea original (PGN)",
                          "Medias jugadas", "Secuencia legal y fiel a Lichess",
                          "Correcciones para entrenar (cada una desde su posición original)"])
            out.writerows(rows)
    return report


if __name__ == "__main__":
    print(json.dumps(check(), indent=2))
