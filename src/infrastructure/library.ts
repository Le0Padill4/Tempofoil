import type { CourseSize } from "../application/opening-library";
import { libraryIndex } from "../application/opening-library";
import { atlas } from "./eco";
import { bookFor, courseSearch } from "./whiteBook";

declare const __LESSON_SIZES__: Record<string, CourseSize>;

export const lessonSizes = __LESSON_SIZES__;
export const library = {
  w: libraryIndex(courseSearch("", "es", "", "w")),
  b: libraryIndex(courseSearch("", "es", "", "b")),
};

// The legacy short black courses omit one-ply entries. The deep curriculum
// includes legal continuations for them, so their bookmarks can resume too.
for (const line of atlas) {
  if (!library.b.lines.has(line.id))
    library.b.lines.set(line.id, { line, family: bookFor("b").family(line) });
}
