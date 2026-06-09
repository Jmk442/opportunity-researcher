export interface ReportRow {
  id: string;
  user_id: string | null;
  niche: string;
  geography: string;
  client_type: string | null;
  price_range_min: number | null;
  price_range_max: number | null;
  price_model: string | null;
  saturation_preference: number;
  report_count: number;
  created_at: string;
  updated_at: string;
  report_status: string;
  opportunity_score_average: number | null;
  raw_input: Record<string, unknown>;
  final_markdown: string | null;
}

export interface ServiceModelRow {
  id: string;
  report_id: string;
  service_name: string;
  provider_name: string;
  provider_url: string;
  proof_url: string | null;
  target_customer: string;
  problem_solved: string;
  ai_automation_usage: string;
  pricing_model: string;
  estimated_price_range: string | null;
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
  sort_order: number;
}

export interface SourceRow {
  id: string;
  service_model_id: string;
  source_url: string;
  source_type: string;
  claim_supported: string;
  confidence_level: string;
  created_at: string;
}
