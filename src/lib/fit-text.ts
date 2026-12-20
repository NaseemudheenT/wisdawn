/**
 * How much to shrink a line so a long name still fits on a card: 1 when it fits in `fits` characters,
 * otherwise smaller in step with its length, never below `min`. (Wide letters are rare in names; `truncate`
 * stays as the last guard.)
 */
export function fitScale(text: string, fits: number, min = 0.5) {
  const n = [...text].length;
  return n <= fits ? 1 : Math.max(min, fits / n);
}
