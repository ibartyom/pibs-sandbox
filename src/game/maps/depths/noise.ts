/** Deterministic integer hash: map texture never flickers between frames. */
export function hash2d(x: number, y: number, seed = 0): number {
  let value = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
}

export function rangeFromHash(x: number, y: number, min: number, max: number, seed = 0): number {
  return min + (max - min) * hash2d(x, y, seed);
}
