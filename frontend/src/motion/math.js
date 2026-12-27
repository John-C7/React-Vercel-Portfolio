export const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
/** Starts fast and lands softly. */
export const ease = (t) => 1 - (1 - t) ** 3;
