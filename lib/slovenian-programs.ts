import type { Program } from "./types";
import rawPrograms from "./slovenian-programs.json";

/**
 * Uradni srednješolski (MVI 2026/27) in akreditirani visokošolski (NAKVIS)
 * izobraževalni programi za slovenske šole in fakultete.
 */
export const SLOVENIAN_PROGRAMS: Program[] = rawPrograms as Program[];
