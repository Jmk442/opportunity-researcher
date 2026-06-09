import OpenAI from 'openai';
import { AppError } from '@/lib/utils/errorHandler';

let openaiInstance: OpenAI | null = null;

export function getAIClient(): OpenAI {
  if (openaiInstance) return openaiInstance;

  const apiKey = process.env.AI_PROVIDER_API_KEY;
  if (!apiKey) {
    throw new AppError('AI provider API key is not configured', 500, 'AI_CONFIG_ERROR');
  }

  openaiInstance = new OpenAI({ apiKey });
  return openaiInstance;
}

export async function callAIChatCompletion(options: {
  model?: string;
  messages: Array<{ role: 'system' | 'user'; content: string }>;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  const client = getAIClient();
  const model = options.model || process.env.AI_MODEL || 'gpt-4o';

  try {
    const response = await client.chat.completions.create({
      model,
      messages: options.messages,
      temperature: options.temperature ?? 0.3,
      max_tokens: options.maxTokens ?? 4000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new AppError('AI returned empty response', 500, 'AI_EMPTY_RESPONSE');
    }

    return content;
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        throw new AppError('AI request timed out. Please try again.', 504, 'AI_TIMEOUT');
      }
      if (error.message.includes('rate limit')) {
        throw new AppError('AI rate limit hit. Please wait a moment.', 429, 'AI_RATE_LIMIT');
      }
      throw new AppError(`AI request failed: ${error.message}`, 500, 'AI_ERROR');
    }

    throw new AppError('Unknown AI error', 500, 'AI_ERROR');
  }
}
