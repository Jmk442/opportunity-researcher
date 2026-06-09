import { ResearchInput } from '@/types';
import { buildSystemPrompt, buildUserPrompt } from './prompts';
import { callAIChatCompletion } from './client';
import { parseAIResponse } from './parser';
import { calculateAverageScore } from '@/lib/scoring/engine';
import { AppError } from '@/lib/utils/errorHandler';

export async function generateResearchReport(input: ResearchInput) {
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt({
    niche: input.niche,
    geography: input.geography || 'United States',
    clientType: input.clientType,
    priceModel: input.priceModel,
    priceRangeMin: input.priceRangeMin,
    priceRangeMax: input.priceRangeMax,
    saturationPreference: input.saturationPreference,
    reportCount: input.reportCount || 5,
  });

  const rawResponse = await callAIChatCompletion({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  const parsed = parseAIResponse(rawResponse);

  // Recalculate average score to ensure consistency
  const scores = parsed.service_models.map(m => m.opportunity_score);
  parsed.opportunity_score_average = calculateAverageScore(scores);

  // Ensure each model has at least one source
  for (const model of parsed.service_models) {
    if (!model.sources || model.sources.length === 0) {
      model.sources = [{
        source_url: model.provider_url,
        source_type: 'provider',
        claim_supported: 'Provider existence and service offering',
        confidence_level: 'assumption',
      }];
    }
  }

  return parsed;
}
