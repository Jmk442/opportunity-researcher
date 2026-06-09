import { ResearchOutputSchema } from '@/lib/validation/researchInput';
import { AppError } from '@/lib/utils/errorHandler';

export function parseAIResponse(raw: string): ReturnType<typeof ResearchOutputSchema.safeParse>['data'] {
  // Extract JSON from potential markdown code blocks
  let jsonString = raw.trim();

  if (jsonString.startsWith('```json')) {
    jsonString = jsonString.replace(/^```json
?/, '').replace(/
?```$/, '');
  } else if (jsonString.startsWith('```')) {
    jsonString = jsonString.replace(/^```
?/, '').replace(/
?```$/, '');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new AppError('AI response was not valid JSON', 500, 'AI_PARSE_ERROR');
  }

  const validated = ResearchOutputSchema.safeParse(parsed);

  if (!validated.success) {
    const issues = validated.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new AppError(`AI response validation failed: ${issues}`, 500, 'AI_VALIDATION_ERROR');
  }

  return validated.data;
}
