import { describe, it, expect } from 'vitest';
import { calculateOpportunityScore, calculateAverageScore } from '@/lib/scoring/engine';

describe('calculateOpportunityScore', () => {
  it('returns 100 for perfect dimensions', () => {
    const score = calculateOpportunityScore({
      pain_severity: 10,
      willingness_to_pay: 10,
      demand_evidence: 10,
      speed_to_roi: 10,
      replicability: 10,
      saturation_level: 1, // wide open = highest score after inversion
      evergreen_potential: 10,
      delivery_complexity: 1, // low complexity = highest score after inversion
    });
    expect(score).toBe(100);
  });

  it('returns low score for poor dimensions', () => {
    const score = calculateOpportunityScore({
      pain_severity: 1,
      willingness_to_pay: 1,
      demand_evidence: 1,
      speed_to_roi: 1,
      replicability: 1,
      saturation_level: 10, // saturated = lowest score after inversion
      evergreen_potential: 1,
      delivery_complexity: 10, // high complexity = lowest score after inversion
    });
    expect(score).toBeLessThan(20);
  });

  it('clamps to 0-100 range', () => {
    const score = calculateOpportunityScore({
      pain_severity: 0,
      willingness_to_pay: 0,
      demand_evidence: 0,
      speed_to_roi: 0,
      replicability: 0,
      saturation_level: 10,
      evergreen_potential: 0,
      delivery_complexity: 10,
    });
    expect(score).toBe(0);
  });
});

describe('calculateAverageScore', () => {
  it('calculates average correctly', () => {
    expect(calculateAverageScore([70, 80, 90])).toBe(80);
  });

  it('rounds to nearest integer', () => {
    expect(calculateAverageScore([73, 74])).toBe(74);
  });

  it('returns 0 for empty array', () => {
    expect(calculateAverageScore([])).toBe(0);
  });
});
