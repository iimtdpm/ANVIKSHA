import { claims as raw, score } from './grading.mjs';
export { score };
export { evidence } from './exhibits.mjs';
export const claims = raw as [string, number, number, string][];
export const labels = ['Verified', 'Contradicted', 'Unsupported', 'Misleading', 'Indeterminate'];
export function model([price = 95, cost = 77, orders = 40000, fixed = 1000000]: number[]) {
  const margin = price - cost;
  return {
    margin,
    result: margin * orders - fixed,
    threshold: margin > 0 ? Math.ceil(fixed / margin) : null,
  };
}
