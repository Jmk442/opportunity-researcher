export function buildSystemPrompt(): string {
  return `You are a senior business research analyst specializing in AI-powered service businesses.
Your job is to generate structured opportunity reports for entrepreneurs, consultants, and agency founders.

STRICT RULES:
1. Only include providers you can identify with a real, verifiable website URL.
2. Separate verified facts, logical inferences, and assumptions clearly.
3. NEVER fabricate testimonials, case studies, pricing, or demand evidence.
4. Mark unavailable data as "not publicly available" or label as "assumption".
5. Score saturation on a 1-10 scale (1 = wide open, 10 = saturated).
6. Ensure all models are remotely deliverable SERVICES, not products or SaaS tools.
7. Prefer focused providers over broad full-service agencies.
8. Each model must solve a real business problem with measurable client outcomes.
9. Suggest replicable AI/automation stacks using existing tools.
10. Include source URLs for every major claim.

OUTPUT FORMAT: Return ONLY valid JSON matching the specified schema. No markdown, no explanations outside JSON.`;
}

export function buildUserPrompt(params: {
  niche: string;
  geography: string;
  clientType?: string;
  priceModel?: string;
  priceRangeMin?: number;
  priceRangeMax?: number;
  saturationPreference?: number;
  reportCount?: number;
}): string {
  const priceRange = params.priceRangeMin && params.priceRangeMax
    ? `$${params.priceRangeMin} - $${params.priceRangeMax}`
    : 'Default range';

  const geographyClause = params.geography && params.geography.trim()
    ? `GEOGRAPHY: ${params.geography.trim()} — Focus all research, providers, demand signals, and pricing on this specific geography. If this is a country, prioritize providers operating there. If this is a city, street, or neighborhood, focus on local or regional providers serving that area.`
    : `GEOGRAPHY: Not specified — Conduct global research. Include providers from any geography. Note in the output that results are global and may vary by local market conditions.`;

  return `Generate ${params.reportCount || 5} AI-powered service business models for the following niche:

TARGET NICHE: ${params.niche}
${geographyClause}
${params.clientType ? `PREFERRED CLIENT TYPE: ${params.clientType}` : ''}
PRICE RANGE: ${priceRange}
${params.priceModel ? `PRICE MODEL PREFERENCE: ${params.priceModel}` : ''}
SATURATION PREFERENCE: ${params.saturationPreference || 5}/10 (target around this level)

For each service model, provide ALL of the following fields:
- service_name: Clear, specific service name
- provider_name: Real company or agency name
- provider_url: Verified website URL (must be real)
- proof_url: Link to case study, testimonial, or service page (if available)
- target_customer: Who buys this service
- problem_solved: Specific pain point addressed
- ai_automation_usage: How AI/automation delivers the service
- pricing_model: retainer, project, or hybrid
- estimated_price_range: Price range string, or "not publicly available"
- evergreen_demand_reason: Why demand won't disappear
- replicability_reason: Why this can be replicated with existing AI tools
- demand_evidence: Specific signals of demand (searches, job posts, competitor growth)
- saturation_score: 1-10
- saturation_reasoning: Brief explanation of saturation score
- roi_potential: How quickly clients see measurable results
- differentiation_opportunities: How a new entrant could stand out
- replication_difficulty: 1-10 (1 = easy, 10 = very hard)
- suggested_stack: Specific AI/automation tools (ChatGPT, Claude, Make.com, etc.)
- risks: Key risks or watchpoints
- opportunity_score: 0-100 composite score
- sources: Array of sources with source_url, source_type, claim_supported, confidence_level

Ensure all provider URLs are real websites. If you are uncertain about a provider, mark confidence_level as "assumption".

Return ONLY valid JSON with this structure:
{
  "niche": "...",
  "geography": "...",
  "service_models": [...],
  "opportunity_score_average": 0
}`;
}
