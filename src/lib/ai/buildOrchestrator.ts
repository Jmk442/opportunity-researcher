import { ServiceModel } from '@/types';
import { UserProfile, BuildResponse, SolutionBlueprint, ArchitectPromptOutput, BuilderPromptOutput } from '@/types/build';
import { callAIChatCompletion } from './client';
import { buildBlueprintPrompt, buildArchitectPrompt, buildBuilderPrompt } from './buildPrompts';
import { AppError } from '@/lib/utils/errorHandler';

export async function generateSolution(
  serviceModel: ServiceModel,
  userProfile?: UserProfile,
  mode?: 'b' | 'c'
): Promise<BuildResponse> {
  const model = process.env.AI_MODEL || 'gpt-4o';
  const effectiveMode = mode || 'c';

  // Generate blueprint and architect always
  const [blueprintRaw, architectRaw] = await Promise.all([
    callAIChatCompletion({
      model,
      messages: [
        { role: 'system', content: 'You are a senior business strategist. You output ONLY valid JSON. No markdown, no explanations outside JSON.' },
        { role: 'user', content: buildBlueprintPrompt(serviceModel, userProfile) },
      ],
      maxTokens: 3000,
      temperature: 0.3,
    }),
    callAIChatCompletion({
      model,
      messages: [
        { role: 'system', content: 'You are a Principal Software Architect. You output ONLY valid JSON. No markdown, no explanations outside JSON.' },
        { role: 'user', content: buildArchitectPrompt(serviceModel, userProfile) },
      ],
      maxTokens: 3500,
      temperature: 0.25,
    }),
  ]);

  // Parse blueprint and architect
  const blueprint = parseAndValidateJSON<SolutionBlueprint>(blueprintRaw, 'blueprint');
  const architect = parseAndValidateJSON<ArchitectPromptOutput>(architectRaw, 'architect');

  // For MODE B, skip builder prompt
  let builder: BuilderPromptOutput | null = null;
  if (effectiveMode === 'c') {
    const builderRaw = await callAIChatCompletion({
      model,
      messages: [
        { role: 'system', content: 'You are a Senior Full-Stack Engineer. You output ONLY valid JSON. No markdown, no explanations outside JSON.' },
        { role: 'user', content: buildBuilderPrompt(serviceModel, userProfile) },
      ],
      maxTokens: 4000,
      temperature: 0.25,
    });
    builder = parseAndValidateJSON<BuilderPromptOutput>(builderRaw, 'builder');

    // Cross-prompt coherence check
    const builderEntities = extractEntitiesFromBuilder(builder);
    const architectEntities = extractEntitiesFromArchitect(architect);
    const orphanedEntities = builderEntities.filter(e => !architectEntities.includes(e));

    if (orphanedEntities.length > 0) {
      console.warn('Cross-prompt coherence issue:', orphanedEntities);
      builder.ambiguities_flagged.push(
        `Builder referenced entities not in architect spec: ${orphanedEntities.join(', ')}`
      );
    }
  }

  return {
    blueprint,
    architectPrompt: architect,
    builderPrompt: builder || {
      ambiguities_flagged: ['MODE B selected — builder plan not generated. Switch to MODE C for starter code.'],
      assumptions_and_non_goals: '',
      file_structure: '',
      component_breakdown: '',
      backend_endpoints: '',
      database_schema: '',
      step_by_step_build_order: '',
      testing_strategy: '',
      deployment_checklist: '',
      coherence_check: { files: [], endpoints: [] },
    },
    meta: {
      generatedAt: new Date().toISOString(),
      modelUsed: model,
      estimatedBuildTime: inferBuildTime(serviceModel.replication_difficulty, userProfile?.technicalSkillLevel),
      mode: effectiveMode,
    },
  };
}

// ... rest of the functions stay the same
function parseAndValidateJSON<T>(raw: string, context: string): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.trim());
  } catch {
    throw new AppError(
      `AI ${context} response was not valid JSON. Try again or use a more capable model.`,
      500,
      'BUILD_PARSE_ERROR'
    );
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new AppError(`AI ${context} response was not a valid JSON object.`, 500, 'BUILD_PARSE_ERROR');
  }
  const obj = parsed as Record<string, unknown>;
  if (context === 'blueprint') {
    const required = ['business_plan', 'pricing_model', 'delivery_method', 'go_to_market_strategy', 'first_30_days_plan', 'risks_and_mitigations'];
    const missing = required.filter(f => !obj[f] || typeof obj[f] !== 'string' || (obj[f] as string).trim() === '');
    if (missing.length > 0) {
      throw new AppError(`Blueprint missing: ${missing.join(', ')}`, 500, 'BUILD_VALIDATION_ERROR');
    }
  }
  if (context === 'architect') {
    const required = ['assumptions_and_non_goals', 'data_model', 'api_design', 'security', 'scalability'];
    const missing = required.filter(f => !obj[f] || typeof obj[f] !== 'string' || (obj[f] as string).trim() === '');
    if (missing.length > 0) {
      throw new AppError(`Architect spec missing: ${missing.join(', ')}`, 500, 'BUILD_VALIDATION_ERROR');
    }
    if (!obj.tech_stack_primary || typeof obj.tech_stack_primary !== 'object') {
      throw new AppError('Architect spec missing tech_stack_primary', 500, 'BUILD_VALIDATION_ERROR');
    }
  }
  if (context === 'builder') {
    const required = ['file_structure', 'component_breakdown', 'backend_endpoints', 'database_schema', 'step_by_step_build_order'];
    const missing = required.filter(f => !obj[f] || typeof obj[f] !== 'string' || (obj[f] as string).trim() === '');
    if (missing.length > 0) {
      throw new AppError(`Builder plan missing: ${missing.join(', ')}`, 500, 'BUILD_VALIDATION_ERROR');
    }
  }
  return parsed as T;
}

function extractEntitiesFromBuilder(builder: BuilderPromptOutput): string[] {
  const entities: string[] = [];
  const schemaText = builder.database_schema || '';
  const tableMatches = schemaText.match(/(?:table|collection|entity)\s*[`"']?(\w+)[`"']?/gi);
  if (tableMatches) {
    tableMatches.forEach(m => {
      const name = m.replace(/(?:table|collection|entity)\s*[`"']?/i, '').replace(/[`"']?$/, '');
      if (name) entities.push(name.toLowerCase());
    });
  }
  const headingMatches = schemaText.match(/(?:^|\n)(?:#{1,3}\s+|Table:\s*|Collection:\s*)(\w+)/gi);
  if (headingMatches) {
    headingMatches.forEach(m => {
      const name = m.replace(/(?:#{1,3}\s+|Table:\s*|Collection:\s*)/i, '').trim();
      if (name) entities.push(name.toLowerCase());
    });
  }
  return [...new Set(entities)];
}

function extractEntitiesFromArchitect(architect: ArchitectPromptOutput): string[] {
  const entities: string[] = [];
  const modelText = architect.data_model || '';
  const matches = modelText.match(/(?:entity|table|model|collection)\s*[`"']?(\w+)[`"']?/gi);
  if (matches) {
    matches.forEach(m => {
      const name = m.replace(/(?:entity|table|model|collection)\s*[`"']?/i, '').replace(/[`"']?$/, '');
      if (name) entities.push(name.toLowerCase());
    });
  }
  const headingMatches = modelText.match(/(?:^|\n)(?:#{1,3}\s+|Entity:\s*|Table:\s*)(\w+)/gi);
  if (headingMatches) {
    headingMatches.forEach(m => {
      const name = m.replace(/(?:#{1,3}\s+|Entity:\s*|Table:\s*)/i, '').trim();
      if (name) entities.push(name.toLowerCase());
    });
  }
  return [...new Set(entities)];
}

function inferBuildTime(difficulty: number, skillLevel?: string): string {
  const baseDays = difficulty * 2;
  const multiplier = skillLevel === 'none' || skillLevel === 'basic' ? 2 : skillLevel === 'advanced' ? 0.6 : 1;
  const days = Math.ceil(baseDays * multiplier);
  return `${days} days`;
}
