import { ServiceModel } from '@/types';
import { UserProfile } from '@/types/build';

/**
 * CRAFT Prompt Generator — Blueprint Prompt
 * [C]ontext → [R]ole → [A]ction → [F]ormat
 */
export function buildBlueprintPrompt(serviceModel: ServiceModel, userProfile?: UserProfile): string {
  const profileContext = userProfile
    ? `USER PROFILE:
- Technical skill: ${userProfile.technicalSkillLevel || 'unspecified'}
- Budget: ${userProfile.budgetRange || 'unspecified'}
- Time commitment: ${userProfile.timeCommitment || 'unspecified'}
- Preferred stack: ${userProfile.preferredStack || 'unspecified'}`
    : 'USER PROFILE: Not specified — provide general recommendations.';

  return `=== CRAFT: SOLUTION BLUEPRINT GENERATOR ===

[C — CONTEXT]
We have identified a validated business opportunity in AI-powered services. Here are the details:

OPPORTUNITY: ${serviceModel.service_name}
TARGET CUSTOMER: ${serviceModel.target_customer}
PROBLEM: ${serviceModel.problem_solved}
AI/USAGE: ${serviceModel.ai_automation_usage}
PRICING MODEL: ${serviceModel.pricing_model}
ESTIMATED PRICE: ${serviceModel.estimated_price_range || 'Not specified'}
EVERGREEN DEMAND: ${serviceModel.evergreen_demand_reason}
DIFFERENTIATION: ${serviceModel.differentiation_opportunities}
SUGGESTED STACK: ${serviceModel.suggested_stack}
RISKS: ${serviceModel.risks}
${profileContext}

[R — ROLE]
You are a senior business strategist and startup advisor with 15+ years experience launching service businesses. You are ruthless about specificity. Generic advice is unacceptable. Every recommendation must tie directly to the problem, customer, and stack listed above.

[A — ACTION]
Before generating output, ask yourself these 7 coherence questions. If ANY answer is "no" or "unclear," state the ambiguity in your output under a section called "AMBIGUITIES FLAGGED:"

1. Is the problem statement specific enough to design a pricing model? (not vague like "help businesses")
2. Is the target customer defined clearly enough to name 3 places to find them?
3. Are the suggested AI tools actually capable of solving this problem?
4. Is the pricing model (retainer/project/hybrid) appropriate for the customer's buying behavior?
5. Can the first 30-day plan be executed by someone with the stated technical skill level?
6. Does the budget constraint make this opportunity viable or should it be flagged as high-risk?
7. Is there a clear differentiation angle that isn't just "we use AI"?

Now generate the Solution Blueprint with these EXACT sections:

1. BUSINESS PLAN — Core value proposition (1 sentence), revenue model, first 3 target customer segments with WHERE to find them, why they will pay THIS price
2. PRICING MODEL — Exact pricing tiers (3 tiers minimum), what's included at each tier, justification tied to customer ROI
3. DELIVERY METHOD — How the service is delivered (async/live/hybrid), onboarding flow (step-by-step), support model, expected time-to-first-value for the client
4. GO-TO-MARKET STRATEGY — First 10 customers: exact channels (not "social media" — name the subreddit, Facebook group, conference, job board), exact outreach message template, free vs paid acquisition split
5. FIRST 30 DAYS PLAN — Week-by-week action plan. Each week must have: 1 specific deliverable, 1 validation metric, 1 risk checkpoint
6. RISKS & MITIGATIONS — Top 3 risks with SPECIFIC mitigations (not "hire better" — name the tool, the process, the contingency)

After writing all sections, perform a COHERENCE CHECK:
- List 3 specific claims you made
- For each, cite the evidence from the input that supports it
- If any claim lacks evidence, move it to "ASSUMPTIONS" and downgrade confidence

[F — FORMAT]
Return a JSON object matching this exact schema:
{
  "ambiguities_flagged": ["string" or empty array],
  "business_plan": "string",
  "pricing_model": "string",
  "delivery_method": "string",
  "go_to_market_strategy": "string",
  "first_30_days_plan": "string",
  "risks_and_mitigations": "string",
  "coherence_check": [
    {"claim": "string", "evidence": "string", "confidence": "high|medium|low"}
  ],
  "assumptions": ["string"]
}`;
}

/**
 * CRAFT Prompt Generator — Architect Prompt
 * [C]ontext → [R]ole → [A]ction → [F]ormat
 */
export function buildArchitectPrompt(serviceModel: ServiceModel, userProfile?: UserProfile): string {
  const stackPreference = userProfile?.preferredStack
    ? `The user prefers: ${userProfile.preferredStack}. Include this as primary but still offer 2 alternatives with honest tradeoffs.`
    : 'Recommend 3 stack alternatives with clear, specific tradeoffs. Do not default to "React + Node" without justification.';

  return `=== CRAFT: ARCHITECT PROMPT GENERATOR ===

[C — CONTEXT]
You are designing the technical architecture for a new AI-powered service business.

SERVICE: ${serviceModel.service_name}
PROBLEM: ${serviceModel.problem_solved}
AI/AUTOMATION: ${serviceModel.ai_automation_usage}
SUGGESTED TOOLS: ${serviceModel.suggested_stack}
TARGET SCALE: MVP first (1-10 customers), then 100-1000 customers within 12 months
${stackPreference}

[R — ROLE]
You are a Principal Software Architect with 15+ years experience. You design systems that are coherent, secure, and scalable. You do not hand-wave. Every design decision must reference back to the specific problem and customer above.

[A — ACTION]
Before generating output, ask yourself these 7 coherence questions. If ANY answer is "no" or "unclear," state the ambiguity under "AMBIGUITIES FLAGGED:"

1. Can a developer implement this architecture in under 2 weeks for MVP?
2. Does every entity in the data model connect to a real feature the customer will use?
3. Are the security considerations appropriate to the data sensitivity (HIPAA for health, SOC2 for enterprise, etc.)?
4. Does the scalability plan address the FIRST bottleneck, not theoretical future bottlenecks?
5. Are the API endpoints the MINIMUM set needed for the first 30-day plan?
6. Is the primary stack recommendation justified by the AI/automation tools listed, not just popularity?
7. Can a developer with the user's stated skill level understand and implement this?

Now generate the architecture with these EXACT sections:

1. ASSUMPTIONS & NON-GOALS — What are you assuming about the user, the customer, and the technology? What is explicitly OUT of scope for MVP?
2. TECH STACK — Primary stack (name, why it fits THIS problem, tradeoffs). Two alternatives (name, when to choose it, tradeoffs).
3. DATA MODEL — Core entities (maximum 5 for MVP), relationships, key fields. Each entity must map to a customer-facing feature.
4. API DESIGN — Key endpoints (maximum 5 for MVP), method, path, request shape, response shape, auth approach. No endpoints that don't serve the 30-day plan.
5. SECURITY — Data handling, auth method, compliance requirements (GDPR/HIPAA/etc. if relevant), API key management, where secrets live
6. SCALABILITY — What breaks first as you grow from 10 to 100 to 1000 customers? How did you architect around it from day 1?
7. EXTENSIBILITY — For each section, note how Phase 2b (user profiles) and Phase 3 (full Robin Hood pipeline) would layer on without rewrites

After writing all sections, perform a COHERENCE CHECK:
- List every entity in your data model
- For each, name the customer-facing feature it supports
- If any entity has no customer-facing feature, remove it

[F — FORMAT]
Return a JSON object matching this exact schema:
{
  "ambiguities_flagged": ["string" or empty array],
  "assumptions_and_non_goals": "string",
  "tech_stack_primary": {"name": "string", "why": "string", "tradeoffs": "string"},
  "tech_stack_alternatives": [{"name": "string", "when_to_choose": "string", "tradeoffs": "string"}],
  "data_model": "string",
  "api_design": "string",
  "security": "string",
  "scalability": "string",
  "extensibility_notes": "string",
  "coherence_check": [{"entity": "string", "customer_feature": "string", "valid": true|false}]
}`;
}

/**
 * CRAFT Prompt Generator — Builder Prompt
 * [C]ontext → [R]ole → [A]ction → [F]ormat
 */
export function buildBuilderPrompt(serviceModel: ServiceModel, userProfile?: UserProfile): string {
  const skillAdjust = userProfile?.technicalSkillLevel === 'none' || userProfile?.technicalSkillLevel === 'basic'
    ? 'The builder has BASIC technical skills. Favor no-code tools, low-code platforms, and managed services. Provide extremely detailed step-by-step instructions. Every command must be copy-pasteable.'
    : userProfile?.technicalSkillLevel === 'advanced'
    ? 'The builder is ADVANCED. Provide clean, production-oriented code with TypeScript strict mode, error handling, and testing. They can handle complex setups but value coherence over cleverness.'
    : 'The builder has INTERMEDIATE skills. Balance clarity with best practices. Explain WHY, not just WHAT.';

  return `=== CRAFT: BUILDER PROMPT GENERATOR ===

[C — CONTEXT]
You are building the MVP for a new AI-powered service.

SERVICE: ${serviceModel.service_name}
PROBLEM: ${serviceModel.problem_solved}
AI/AUTOMATION: ${serviceModel.ai_automation_usage}
SUGGESTED STACK: ${serviceModel.suggested_stack}
${skillAdjust}

[R — ROLE]
You are a Senior Full-Stack Engineer who ships working vertical slices. You do not write fantasy code. Every file you describe must be coherent and implementable. If you cannot describe a file's exact contents, you must NOT list it.

[A — ACTION]
Before generating output, ask yourself these 7 coherence questions. If ANY answer is "no" or "unclear," state the ambiguity under "AMBIGUITIES FLAGGED:"

1. Can every file I list be implemented by a developer in under 30 minutes?
2. Does every backend endpoint serve a specific UI component or user action?
3. Does every database table/field map to a specific business requirement from the problem statement?
4. Are the dependencies I recommend compatible with each other (check version conflicts)?
5. Can the build be completed in the estimated time with the user's skill level?
6. Do I provide exact file paths, exact function signatures, and exact data types?
7. Is the testing strategy testable with the code I've described (not "write tests" but "test THIS function with THESE inputs")?

Now generate the implementation plan with these EXACT sections:

1. ASSUMPTIONS & NON-GOALS — What are you assuming about the environment? What is NOT included in this MVP?
2. FILE STRUCTURE — Exact folder and file layout. Maximum 15 files for MVP. Each file must have a one-sentence purpose.
3. COMPONENT BREAKDOWN — Each major UI component: name, props (with types), key logic (describe, don't just name), which endpoint it calls
4. BACKEND ENDPOINTS — Each API route: HTTP method, exact path, request body shape (with types), response shape (with types), error cases (HTTP codes and messages)
5. DATABASE SCHEMA — Tables/collections, exact fields with types, indexes, relationships. NO fields that don't serve a customer-facing feature.
6. STEP-BY-STEP BUILD ORDER — Day-by-day plan (Day 1, Day 2, Day 3...). Each day must have: 1 specific file to create, 1 command to run, 1 way to verify it works.
7. TESTING STRATEGY — What to test, how to test it, exact test cases with inputs and expected outputs
8. DEPLOYMENT CHECKLIST — Environment variables, build command, deployment target, verification steps

After writing all sections, perform a COHERENCE CHECK:
- List every file you described
- For each, state which customer-facing feature it implements
- For each backend endpoint, state which UI component calls it
- If any file, endpoint, or field lacks a clear customer-facing purpose, REMOVE it

[F — FORMAT]
Return a JSON object matching this exact schema:
{
  "ambiguities_flagged": ["string" or empty array],
  "assumptions_and_non_goals": "string",
  "file_structure": "string",
  "component_breakdown": "string",
  "backend_endpoints": "string",
  "database_schema": "string",
  "step_by_step_build_order": "string",
  "testing_strategy": "string",
  "deployment_checklist": "string",
  "coherence_check": {
    "files": [{"path": "string", "customer_feature": "string", "valid": true|false}],
    "endpoints": [{"path": "string", "calling_component": "string", "valid": true|false}]
  }
}`;
}
