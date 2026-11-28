import type { ResultInterpretation } from '../types';

export function computeInterpretation(
  value: number,
  referenceMin: number,
  referenceMax: number,
): ResultInterpretation {
  if (value > referenceMax) return 'above_range';
  if (value < referenceMin) return 'below_range';
  return 'in_range';
}
