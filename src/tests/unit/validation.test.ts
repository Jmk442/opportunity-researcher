import { describe, it, expect } from 'vitest';
import { ResearchInputSchema, ServiceModelSchema } from '@/lib/validation/researchInput';

describe('ResearchInputSchema', () => {
  it('validates required niche', () => {
    const result = ResearchInputSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(i => i.path[0] === 'niche')).toBe(true);
    }
  });

  it('accepts valid input with defaults', () => {
    const result = ResearchInputSchema.safeParse({ niche: 'Dental Practices' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.geography).toBe('United States');
      expect(result.data.saturationPreference).toBe(5);
      expect(result.data.reportCount).toBe(5);
    }
  });

  it('rejects niche over 120 characters', () => {
    const result = ResearchInputSchema.safeParse({ niche: 'a'.repeat(121) });
    expect(result.success).toBe(false);
  });

  it('rejects saturation outside 1-10', () => {
    const result = ResearchInputSchema.safeParse({ niche: 'Test', saturationPreference: 11 });
    expect(result.success).toBe(false);
  });

  it('validates price range min <= max', () => {
    const result = ResearchInputSchema.safeParse({
      niche: 'Test',
      priceRangeMin: 5000,
      priceRangeMax: 1000,
    });
    expect(result.success).toBe(false);
  });
});

describe('ServiceModelSchema', () => {
  const validModel = {
    service_name: 'AI Appointment Scheduling',
    provider_name: 'SmartSchedule AI',
    provider_url: 'https://example.com',
    target_customer: 'Dental practices',
    problem_solved: 'Reducing no-shows',
    ai_automation_usage: 'NLP for scheduling',
    pricing_model: 'retainer',
    evergreen_demand_reason: 'Always needed',
    replicability_reason: 'Easy with APIs',
    demand_evidence: 'High search volume',
    saturation_score: 5,
    saturation_reasoning: 'Moderate competition',
    roi_potential: 'Immediate',
    differentiation_opportunities: 'Niche focus',
    replication_difficulty: 3,
    suggested_stack: 'Make.com + OpenAI',
    risks: 'API dependency',
    opportunity_score: 75,
    sources: [{
      source_url: 'https://example.com',
      source_type: 'provider',
      claim_supported: 'Provider exists',
      confidence_level: 'medium',
    }],
  };

  it('validates a complete service model', () => {
    const result = ServiceModelSchema.safeParse(validModel);
    expect(result.success).toBe(true);
  });

  it('rejects invalid URL', () => {
    const result = ServiceModelSchema.safeParse({
      ...validModel,
      provider_url: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('rejects out-of-range saturation score', () => {
    const result = ServiceModelSchema.safeParse({
      ...validModel,
      saturation_score: 15,
    });
    expect(result.success).toBe(false);
  });

  it('rejects out-of-range opportunity score', () => {
    const result = ServiceModelSchema.safeParse({
      ...validModel,
      opportunity_score: 150,
    });
    expect(result.success).toBe(false);
  });
});
