import { z } from 'zod';

export const ResearchInputSchema = z.object({
  niche: z.string().min(1, 'Target industry is required').max(120, 'Max 120 characters'),
  geography: z.string().max(100).optional().default(''),
  clientType: z.string().max(100).optional(),
  priceModel: z.enum(['retainer', 'project', 'both']).optional().default('both'),
  priceRangeMin: z.number().int().min(0).optional(),
  priceRangeMax: z.number().int().min(0).optional(),
  saturationPreference: z.number().int().min(1).max(10).optional().default(5),
  reportCount: z.number().int().min(1).max(5).optional().default(5),
}).refine(
  (data) => {
    if (data.priceRangeMin !== undefined && data.priceRangeMax !== undefined) {
      return data.priceRangeMin <= data.priceRangeMax;
    }
    return true;
  },
  { message: 'Min price must be less than or equal to max price', path: ['priceRangeMax'] }
);

export const ServiceModelSchema = z.object({
  service_name: z.string().min(1).max(200),
  provider_name: z.string().min(1).max(200),
  provider_url: z.string().url('Provider URL must be valid'),
  proof_url: z.string().url().optional().or(z.literal('')),
  target_customer: z.string().min(1),
  problem_solved: z.string().min(1),
  ai_automation_usage: z.string().min(1),
  pricing_model: z.enum(['retainer', 'project', 'hybrid']),
  estimated_price_range: z.string().optional(),
  evergreen_demand_reason: z.string().min(1),
  replicability_reason: z.string().min(1),
  demand_evidence: z.string().min(1),
  saturation_score: z.number().int().min(1).max(10),
  saturation_reasoning: z.string().min(1),
  roi_potential: z.string().min(1),
  differentiation_opportunities: z.string().min(1),
  replication_difficulty: z.number().int().min(1).max(10),
  suggested_stack: z.string().min(1),
  risks: z.string().min(1),
  opportunity_score: z.number().int().min(0).max(100),
  sources: z.array(z.object({
    source_url: z.string().url(),
    source_type: z.enum(['provider', 'case_study', 'testimonial', 'pricing', 'demand_signal', 'competitor', 'other']),
    claim_supported: z.string(),
    confidence_level: z.enum(['high', 'medium', 'low', 'assumption']),
  })),
});

export const ResearchOutputSchema = z.object({
  niche: z.string(),
  geography: z.string(),
  service_models: z.array(ServiceModelSchema).min(1).max(5),
  opportunity_score_average: z.number().int().min(0).max(100),
});

export type ResearchInputType = z.infer<typeof ResearchInputSchema>;
export type ServiceModelType = z.infer<typeof ServiceModelSchema>;
export type ResearchOutputType = z.infer<typeof ResearchOutputSchema>;
