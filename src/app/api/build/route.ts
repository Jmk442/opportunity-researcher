import { NextRequest, NextResponse } from 'next/server';
import { BuildRequestSchema } from '@/lib/validation/buildInput';
import { generateSolution } from '@/lib/ai/buildOrchestrator';
import { checkRateLimit } from '@/lib/utils/rateLimit';
import { handleApiError, AppError } from '@/lib/utils/errorHandler';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const ip = request.ip ?? request.headers.get('x-forwarded-for') ?? 'anonymous';
    const rateLimit = checkRateLimit(ip, 3, 60 * 60 * 1000); // 3 builds per hour

    if (!rateLimit.allowed) {
      throw new AppError(
        `Build rate limit exceeded. Try again in ${Math.ceil((rateLimit.resetAt - Date.now()) / 1000)} seconds.`,
        429,
        'BUILD_RATE_LIMITED'
      );
    }

    const body = await request.json();
    const validated = BuildRequestSchema.safeParse(body);

    if (!validated.success) {
      throw new AppError(
        `Validation failed: ${validated.error.issues.map(i => i.message).join('; ')}`,
        400,
        'BUILD_VALIDATION_ERROR'
      );
    }

    if (!process.env.AI_PROVIDER_API_KEY) {
      throw new AppError('AI service is not configured', 503, 'AI_CONFIG_ERROR');
    }

    const { serviceModel, userProfile, mode } = validated.data;
    const solution = await generateSolution(serviceModel, userProfile, mode);

    return NextResponse.json({ success: true, solution });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
