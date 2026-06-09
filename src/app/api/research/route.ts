import { NextRequest, NextResponse } from 'next/server';
import { ResearchInputSchema } from '@/lib/validation/researchInput';
import { generateResearchReport } from '@/lib/ai/orchestrator';
import { checkRateLimit } from '@/lib/utils/rateLimit';
import { handleApiError, AppError } from '@/lib/utils/errorHandler';
import { ResearchReport, ResearchInput } from '@/types';
import { saveReport } from '@/lib/db/queries';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Rate limiting by IP
    const ip = request.ip ?? request.headers.get('x-forwarded-for') ?? 'anonymous';
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      throw new AppError(
        `Rate limit exceeded. Try again in ${Math.ceil((rateLimit.resetAt - Date.now()) / 1000)} seconds.`,
        429,
        'RATE_LIMITED'
      );
    }

    const body = await request.json();
    const validated = ResearchInputSchema.safeParse(body);

    if (!validated.success) {
      throw new AppError(
        `Validation failed: ${validated.error.issues.map(i => i.message).join('; ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }

    const input = validated.data;

    // Check API key
    if (!process.env.AI_PROVIDER_API_KEY) {
      throw new AppError('AI service is not configured', 503, 'AI_CONFIG_ERROR');
    }

    const aiResult = await generateResearchReport(input);

    const report: ResearchReport = {
      id: crypto.randomUUID(),
      niche: aiResult.niche,
      geography: aiResult.geography,
      service_models: aiResult.service_models,
      opportunity_score_average: aiResult.opportunity_score_average,
      created_at: new Date().toISOString(),
      status: 'complete',
    };

    // Persist to database if Supabase is configured
    // Falls back to returning report directly if DB unavailable
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        await saveReport(report, input as unknown as Record<string, unknown>);
      }
    } catch (dbError) {
      // Non-blocking: log DB error but still return report to user
      console.warn('Database save failed, returning report directly:', dbError instanceof Error ? dbError.message : dbError);
    }

    return NextResponse.json({ success: true, report });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
