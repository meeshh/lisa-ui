export interface Point {
  at: number;
  value: number;
}
/** What is known without a gap, one after the other. */
export const runsOf = (values: readonly (number | null)[]) => {
  const runs: Point[][] = [];
  let run: Point[] | null = null;
  for (const [at, value] of values.entries()) {
    if (value === null) {
      run = null;
      continue;
    }
    if (!run) {
      run = [];
      runs.push(run);
    }
    run.push({ at, value });
  }
  return runs;
};
