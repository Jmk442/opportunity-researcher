import { ResearchReport, ServiceModel } from '@/types';

function escapeCsvField(value: string): string {
  const str = String(value || '').replace(/"/g, '""');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str}"`;
  }
  return str;
}

function modelToRow(model: ServiceModel, report: ResearchReport, index: number): string {
  const fields = [
    index + 1,
    report.niche,
    report.geography,
    model.service_name,
    model.provider_name,
    model.provider_url,
    model.proof_url || '',
    model.target_customer,
    model.problem_solved,
    model.ai_automation_usage,
    model.pricing_model,
    model.estimated_price_range || 'N/A',
    model.evergreen_demand_reason,
    model.replicability_reason,
    model.demand_evidence,
    model.saturation_score,
    model.saturation_reasoning,
    model.roi_potential,
    model.differentiation_opportunities,
    model.replication_difficulty,
    model.suggested_stack,
    model.risks,
    model.opportunity_score,
    report.opportunity_score_average,
    model.sources.map(s => `${s.source_type}: ${s.source_url} (${s.confidence_level})`).join('; '),
  ];

  return fields.map(f => escapeCsvField(String(f))).join(',');
}

export function generateCsvReport(report: ResearchReport): string {
  const headers = [
    'Rank',
    'Niche',
    'Geography',
    'Service Name',
    'Provider Name',
    'Provider URL',
    'Proof URL',
    'Target Customer',
    'Problem Solved',
    'AI/Automation Usage',
    'Pricing Model',
    'Estimated Price Range',
    'Evergreen Demand Reason',
    'Replicability Reason',
    'Demand Evidence',
    'Saturation Score',
    'Saturation Reasoning',
    'ROI Potential',
    'Differentiation Opportunities',
    'Replication Difficulty',
    'Suggested Stack',
    'Risks',
    'Opportunity Score',
    'Average Opportunity Score',
    'Sources',
  ];

  const headerRow = headers.map(h => escapeCsvField(h)).join(',');
  const rows = report.service_models.map((m, i) => modelToRow(m, report, i));

  return [headerRow, ...rows].join('\n');
}
