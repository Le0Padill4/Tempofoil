# Personal repertoire

## Editing

Choose White or Black, play both sides and save the branch. Use the move strip or the previous/next buttons to revisit a position. Choosing a different move before the end forks the path and preserves the saved branch. Extending the end or changing a name or note increments that branch’s version when saved. The editor confirms trimming, abandoning a draft for another branch and deletion. Save before leaving the editor. Drafts and the one-step undo buffer are in memory. Undo restores the prior snapshot while the editor remains mounted and no subsequent change has replaced the repertoire.

Notes and arrows belong to a particular branch and half-move. To toggle an arrow, enable drawing, then select its start and end squares by mouse, touch or keyboard. Choose the same arrow again or remove its listed coordinate pair. A position can hold eight arrows and 1,000 characters of notes. The editor accepts up to 2,000 saved branches across both sides and 160 half-moves per branch. Storage and sync payload limits may constrain the practical maximum.

## Model

Each line has an ID, side, name, positive edit version, canonical SAN path and optional marks indexed by ply, including zero for the start. The derived graph indexes the chosen side’s positions by placement, turn, castling rights and legal en passant target. It keeps all incoming paths. The same-position panel displays saved alternatives, identifying transpositions with a text label. Selecting a connection switches paths and advances to that continuation if available. Removing a path leaves other paths and their notes intact. The graph is for learning, independent of draw-claim history or the engine’s analysis cache.

## PGN interchange

Use **Import or export PGN** to add a study as text or from a file. Playable study lines can end in `*` here. They never enter the completed-game review workflow. Import expands [PGN nested variations](https://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm) by undoing the preceding move. Every move is checked against [chess.js strict SAN](https://jhlywa.github.io/chess.js/), including check and mate suffixes. Zero-style castling is converted to letter O. Move numbers, NAGs and trailing !/? marks are ignored. Standard start only. Tags specifying FEN and non-standard variants are rejected. The active color is the default unless the exported StudyColor tag specifies a side.

Each import accepts 256 KiB of UTF-8, 16 nested levels, 200 branches and 4,000 expanded half-moves. Importing malformed moves or unbalanced variations cancels that batch. Branches matching an existing side, path and annotations are skipped on import. Repeating an import keeps the original names.

Export creates one game per saved path for the selected side, preserving alternatives as separate games with Event, StudyColor, StudyVersion and inline comments. Re-import creates new IDs and starts the edit version at one. Splitting a large export may be needed to stay within the per-import limits. Arrows use the common [%cal] extension with a single color. Raw markup is never executed. In the PGN copy only, line breaks are flattened, tag double quotes become typographic apostrophes for reader compatibility, and braces and embedded annotation directives in notes are neutralized. Use an application data export for exact archival fidelity.

## Verification

Run `npx vitest run test/repertoire.test.ts`. An isolated Chromium smoke exercised the Spanish editor with reduced motion, mouse inputs, branch creation, arrows, notes, two linked continuations, deletion, undo, import and download on 2026-12-27. The editor fixture fit 375×812 and 1366×768. This component check used temporary shell styles. Production layout, persistence, theme contrast and actual mobile devices require separate evidence.
