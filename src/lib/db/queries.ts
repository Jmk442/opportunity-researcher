import { getSupabaseAdmin } from './supabase';
import { ResearchReport, ServiceModel, Source } from '@/types';

export async function saveReport(report: ResearchReport, rawInput: Record<string, unknown>): Promise<string> {
  const admin = getSupabaseAdmin();

  const { data: reportData, error: reportError } = await admin
    .from('reports')
    .insert({
      niche: report.niche,
      geography: report.geography,
      report_status: report.status,
      opportunity_score_average: report.opportunity_score_average,
      raw_input: rawInput,
      final_markdown: null,
    })
    .select('id')
    .single();

  if (reportError || !reportData) {
    throw new Error(`Failed to save report: ${reportError?.message || 'Unknown error'}`);
  }

  const reportId = reportData.id;

  for (let i = 0; i < report.service_models.length; i++) {
    const model = report.service_models[i];
    await saveServiceModel(admin, reportId, model, i);
  }

  return reportId;
}

async function saveServiceModel(
  admin: ReturnType<typeof getSupabaseAdmin>,
  reportId: string,
  model: ServiceModel,
  sortOrder: number
): Promise<void> {
  const { data: modelData, error: modelError } = await admin
    .from('service_models')
    .insert({
      report_id: reportId,
      service_name: model.service_name,
      provider_name: model.provider_name,
      provider_url: model.provider_url,
      proof_url: model.proof_url || null,
      target_customer: model.target_customer,
      problem_solved: model.problem_solved,
      ai_automation_usage: model.ai_automation_usage,
      pricing_model: model.pricing_model,
      estimated_price_range: model.estimated_price_range || null,
      evergreen_demand_reason: model.evergreen_demand_reason,
      replicability_reason: model.replicability_reason,
      demand_evidence: model.demand_evidence,
      saturation_score: model.saturation_score,
      saturation_reasoning: model.saturation_reasoning,
      roi_potential: model.roi_potential,
      differentiation_opportunities: model.differentiation_opportunities,
      replication_difficulty: model.replication_difficulty,
      suggested_stack: model.suggested_stack,
      risks: model.risks,
      opportunity_score: model.opportunity_score,
      sort_order: sortOrder,
    })
    .select('id')
    .single();

  if (modelError || !modelData) {
    throw new Error(`Failed to save service model: ${modelError?.message || 'Unknown error'}`);
  }

  for (const source of model.sources) {
    await saveSource(admin, modelData.id, source);
  }
}

async function saveSource(
  admin: ReturnType<typeof getSupabaseAdmin>,
  serviceModelId: string,
  source: Source
): Promise<void> {
  const { error } = await admin.from('sources').insert({
    service_model_id: serviceModelId,
    source_url: source.source_url,
    source_type: source.source_type,
    claim_supported: source.claim_supported,
    confidence_level: source.confidence_level,
  });

  if (error) {
    console.warn(`Failed to save source: ${error.message}`);
  }
}
