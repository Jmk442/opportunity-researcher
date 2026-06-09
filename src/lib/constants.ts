export const DEFAULT_GEOGRAPHY = '';
export const DEFAULT_SATURATION = 5;
export const DEFAULT_REPORT_COUNT = 5;
export const DEFAULT_PRICE_RANGE = {
  retainer: { min: 500, max: 5000 },
  project: { min: 2000, max: 10000 },
};

export const RATE_LIMIT = {
  maxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 5,
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000, // 1 hour
};

export const AI_CONFIG = {
  model: process.env.AI_MODEL || 'gpt-4o',
  maxTokens: 4000,
  temperature: 0.3,
};

export const CONFIDENCE_LEVELS = {
  high: 'Verified source',
  medium: 'Partially verified',
  low: 'Limited verification',
  assumption: 'Assumption / inference',
} as const;

export const SOURCE_TYPE_LABELS = {
  provider: 'Provider',
  case_study: 'Case Study',
  testimonial: 'Testimonial',
  pricing: 'Pricing',
  demand_signal: 'Demand Signal',
  competitor: 'Competitor',
  other: 'Other',
} as const;

export const SCORE_WEIGHTS = {
  pain_severity: 0.15,
  willingness_to_pay: 0.15,
  demand_evidence: 0.15,
  speed_to_roi: 0.15,
  replicability: 0.15,
  saturation_level: 0.1,
  evergreen_potential: 0.1,
  delivery_complexity: 0.05,
} as const;
