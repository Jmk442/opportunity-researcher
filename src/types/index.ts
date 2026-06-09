export interface ResearchInput {
  niche: string;
  geography?: string;
  clientType?: string;
  priceModel?: 'retainer' | 'project' | 'both';
  priceRangeMin?: number;
  priceRangeMax?: number;
  saturationPreference?: number;
  reportCount?: number;
}

export interface Source {
  source_url: string;
  source_type: 'provider' | 'case_study' | 'testimonial' | 'pricing' | 'demand_signal' | 'competitor' | 'other';
  claim_supported: string;
  confidence_level: 'high' | 'medium' | 'low' | 'assumption';
}

export interface ServiceModel {
  service_name: string;
  provider_name: string;
  provider_url: string;
  proof_url?: string;
  target_customer: string;
  problem_solved: string;
  ai_automation_usage: string;
  pricing_model: 'retainer' | 'project' | 'hybrid';
  estimated_price_range?: string;
  evergreen_demand_reason: string;
  replicability_reason: string;
  demand_evidence: string;
  saturation_score: number;
  saturation_reasoning: string;
  roi_potential: string;
  differentiation_opportunities: string;
  replication_difficulty: number;
  suggested_stack: string;
  risks: string;
  opportunity_score: number;
  sources: Source[];
}

export interface ResearchReport {
  id: string;
  niche: string;
  geography: string;
  service_models: ServiceModel[];
  opportunity_score_average: number;
  created_at: string;
  status: 'pending' | 'generating' | 'complete' | 'error';
}

export interface ScoreDimension {
  pain_severity: number;
  willingness_to_pay: number;
  demand_evidence: number;
  speed_to_roi: number;
  replicability: number;
  saturation_level: number; // inverted: lower saturation = higher score
  evergreen_potential: number;
  delivery_complexity: number; // inverted: lower complexity = higher score
}

export type ReportStatus = 'pending' | 'generating' | 'complete' | 'error';
export type PriceModel = 'retainer' | 'project' | 'both';
