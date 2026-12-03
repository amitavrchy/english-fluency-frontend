import type { GrammarLesson } from "../../types";
import { advancedLessons } from "./advanced";
import { basicLessons } from "./basics";

/** Every grammar lesson, A1 to C2. */
export const grammarLessons: GrammarLesson[] = [...basicLessons, ...advancedLessons];
