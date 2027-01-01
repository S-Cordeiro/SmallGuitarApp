/** Pitch detection for the tuner (McLeod method: normalized autocorrelation). */

export const MIN_FREQUENCY = 60;
export const MAX_FREQUENCY = 1000;

// Low, so a string that is fading out while being tuned is still followed.
const SILENCE_RMS = 0.002;
const MIN_CLARITY = 0.5;
const PEAK_RATIO = 0.9;

/** Returns the fundamental frequency (Hz) of the sound, or null if silent / not a clear note. */
export function detectPitch(samples: Float32Array, sampleRate: number): number | null {
  const size = samples.length;
  let energy = 0;
  for (let i = 0; i < size; i++) energy += (samples[i] ?? 0) ** 2;
  if (Math.sqrt(energy / size) < SILENCE_RMS) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / MAX_FREQUENCY));
  const maxLag = Math.min(Math.ceil(sampleRate / MIN_FREQUENCY), Math.floor(size / 2));

  // nsdf[lag] is 1 when the signal repeats perfectly every `lag` samples.
  const nsdf = new Float64Array(maxLag + 2);
  for (let lag = 0; lag < nsdf.length; lag++) {
    let correlation = 0;
    let squares = 0;
    for (let i = 0; i + lag < size; i++) {
      const a = samples[i] ?? 0;
      const b = samples[i + lag] ?? 0;
      correlation += a * b;
      squares += a * a + b * b;
    }
    nsdf[lag] = squares > 0 ? (2 * correlation) / squares : 0;
  }

  // Highest point of each positive lobe, after the first dip below zero.
  const peaks: number[] = [];
  let lag = 1;
  while (lag < nsdf.length && (nsdf[lag] ?? 0) > 0) lag++;
  let best = -1;
  for (; lag < nsdf.length - 1; lag++) {
    const value = nsdf[lag] ?? 0;
    if (value > 0) {
      if (best < 0 || value > (nsdf[best] ?? 0)) best = lag;
    } else if (best >= 0) {
      peaks.push(best);
      best = -1;
    }
  }
  if (best >= 0) peaks.push(best);

  const usable = peaks.filter((p) => p >= minLag && p <= maxLag);
  const highest = Math.max(0, ...usable.map((p) => nsdf[p] ?? 0));
  if (highest < MIN_CLARITY) return null;

  // The first strong peak is the fundamental (later ones are multiples of it).
  const period = usable.find((p) => (nsdf[p] ?? 0) >= PEAK_RATIO * highest);
  if (period === undefined) return null;

  // Refine between samples with a parabola through the three points.
  const left = nsdf[period - 1] ?? 0;
  const mid = nsdf[period] ?? 0;
  const right = nsdf[period + 1] ?? 0;
  const curve = left - 2 * mid + right;
  const shift = curve !== 0 ? (left - right) / (2 * curve) : 0;
  return sampleRate / (period + shift);
}
