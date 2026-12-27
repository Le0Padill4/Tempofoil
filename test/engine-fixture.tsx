import { useState } from "react";
import { createRoot } from "react-dom/client";
import AnalysisView from "../src/ui/AnalysisView";
import { type Analysis, PRESETS } from "../src/domain/analysis";
import { parseOne } from "../src/infrastructure/import";
import { Engine } from "../src/infrastructure/engine";

const engine = new Engine();
const game = parseOne('[White "Demo"]\n[Black "Fixture"]\n\n1. f3 e5 2. g4 Qh4# 0-1', "w");
function Fixture() {
  const [analysis, done] = useState<Analysis>();
  const [bookmarks, save] = useState<number[]>([]);
  const [action, notify] = useState("");
  return (
    <>
      <AnalysisView
        actions={{ games: [], studyLine: () => {}, reviewGame: () => {} }}
        game={game}
        analysis={analysis}
        settings={PRESETS.quick}
        lang="en"
        engine={engine}
        onAnalysis={(result) => {
          done(result);
          return true;
        }}
        saved={[]}
        onSave={() => notify("saved")}
        onPractice={(m) => notify(`practice ${m.ply}`)}
        onSpar={() => notify("spar")}
        bookmarks={bookmarks}
        onBookmark={(p) => save([p])}
      />
      <output>{action}</output>
    </>
  );
}
const mount = document.querySelector("main");
if (mount) createRoot(mount).render(<Fixture />);
