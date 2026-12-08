import { describe, expect, it } from 'vitest';
import { getElapsedDuration } from './assessmentTiming';

describe('getElapsedDuration', () => {
  it('returns elapsed time from the countdown', () => {
    expect(getElapsedDuration(2700, 1200)).toBe(1500);
  });

  it('clamps invalid remaining values', () => {
    expect(getElapsedDuration(2700, -5)).toBe(2700);
    expect(getElapsedDuration(2700, 3000)).toBe(0);
  });
});
