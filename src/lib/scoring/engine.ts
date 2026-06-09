import { ScoreDimension } from '@/types';
import { SCORE_WEIGHTS } from '@/lib/constants';

export function calculateOpportunityScore(dimensions: ScoreDimension): number {
  // Normalize saturation: lower saturation = higher score
  const normalizedSaturation = 11 - dimensions.saturation_level;

  // Normalize delivery complexity: lower complexity = higher score
  const normalizedComplexity = 11 - dimensions.delivery_complexity;

  const weightedScore =
    dimensions.pain_severity * SCORE_WEIGHTS.pain_severity +
    dimensions.willingness_to_pay * SCORE_WEIGHTS.willingness_to_pay +
    dimensions.demand_evidence * SCORE_WEIGHTS.demand_evidence +
    dimensions.speed_to_roi * SCORE_WEIGHTS.speed_to_roi +
    dimensions.replicability * SCORE_WEIGHTS.replicability +
    normalizedSaturation * SCORE_WEIGHTS.saturation_level +
    dimensions.evergreen_potential * SCORE_WEIGHTS.evergreen_potential +
    normalizedComplexity * SCORE_WEIGHTS.delivery_complexity;

  // Scale from ~0-10 weighted to 0-100
  return Math.round(Math.min(100, Math.max(0, weightedScore * 10)));
}

export function calculateAverageScore(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function extractDimensionsFromModel(model: {
  saturation_score: number;
  replication_difficulty: number;
  opportunity_score: number;
}): ScoreDimension {
  // Heuristic extraction when full dimensions aren't available
  // Use opportunity_score to infer sub-dimensions proportionally
  const base = model.opportunity_score / 10;

  return {
    pain_severity: Math.min(10, Math.round(base * 1.1)),
    willingness_to_pay: Math.min(10, Math.round(base * 1.0)),
    demand_evidence: Math.min(10, Math.round(base * 1.05)),
    speed_to_roi: Math.min(10, Math.round(base * 0.95)),
    replicability: Math.min(10, Math.max(1, 11 - model.replication_difficulty)),
    saturation_level: model.saturation_score,
    evergreen_potential: Math.min(10, Math.round(base * 1.0)),
    delivery_complexity: model.replication_difficulty,
  };
}
