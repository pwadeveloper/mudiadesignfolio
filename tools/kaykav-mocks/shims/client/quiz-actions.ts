// Stand-in for the server grader: same result shape, a sample answer key.
// Like the real one, corrections are returned ONLY on a pass.
const KEY: Record<string, string> = { qq1: 'o2', qq2: 'o4', qq3: 'o9' };
let best = 0;
export type GradeResult = any;
export async function gradeAttempt({ answers }: { answers: Record<string, string> }) {
  await new Promise((r) => setTimeout(r, 650));
  const ids = Object.keys(KEY);
  const right = ids.filter((q) => answers[q] === KEY[q]).length;
  const score = Math.round((right / ids.length) * 100);
  const passed = score >= 70;
  best = Math.max(best, score);
  return { ok: true, score, passed, passMark: 70, bestScore: best, completed: passed, certificate: null, corrections: passed ? { ...KEY } : undefined };
}
