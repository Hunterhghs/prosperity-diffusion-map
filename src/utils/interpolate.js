import { YEAR_STEP } from '../config.js';

/**
 * Linearly interpolate a value at `year` from a sparse { year: value } object.
 * Keys are assumed to be numeric years at regular intervals.
 */
export function interpolateTimeseries(sparseObj, year) {
  const keys = Object.keys(sparseObj).map(Number).sort((a, b) => a - b);
  if (keys.length === 0) return 0;
  if (year <= keys[0]) return sparseObj[keys[0]];
  if (year >= keys[keys.length - 1]) return sparseObj[keys[keys.length - 1]];

  let lo = keys[0], hi = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (keys[i] <= year && keys[i + 1] >= year) {
      lo = keys[i];
      hi = keys[i + 1];
      break;
    }
  }

  if (lo === hi) return sparseObj[lo];
  const t = (year - lo) / (hi - lo);
  return sparseObj[lo] * (1 - t) + sparseObj[hi] * t;
}

/**
 * For an array of values at regular YEAR_STEP intervals starting from startYear,
 * return the interpolated value at the given year.
 */
export function interpolateArray(values, startYear, year) {
  const idx = (year - startYear) / YEAR_STEP;
  if (idx <= 0) return values[0];
  if (idx >= values.length - 1) return values[values.length - 1];
  const lo = Math.floor(idx);
  const t = idx - lo;
  return values[lo] * (1 - t) + values[lo + 1] * t;
}

/**
 * Compute a diffusion weight for a node at a given year.
 * Ramps from 0 at activationYear to full weight over ~20 years.
 */
export function nodeDiffusionWeight(node, year) {
  const props = node.properties || node;
  const activation = props.activationYear || 2025;
  const weight = props.weight || 0.5;
  if (year < activation) return 0;
  const elapsed = year - activation;
  const ramp = Math.min(1, elapsed / 20);
  return weight * ramp;
}
