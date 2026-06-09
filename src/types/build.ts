export interface UserProfile {
  technicalSkillLevel?: 'none' | 'basic' | 'intermediate' | 'advanced';
  budgetRange?: string;
  timeCommitment?: string;
  preferredStack?: string;
}

// CRAFT Blueprint Output
export interface CoherenceCheckItem {
  claim: string;
  evidence: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface SolutionBlueprint {
  ambiguities_flagged: string[];
  business_plan: string;
  pricing_model: string;
  delivery_method: string;
  go_to_market_strategy: string;
  first_30_days_plan: string;
  risks_and_mitigations: string;
  coherence_check: CoherenceCheckItem[];
  assumptions: string[];
}

// CRAFT Architect Output
export interface TechStackOption {
  name: string;
  why: string;
  tradeoffs: string;
}

export interface ArchitectTechStackAlternative {
  name: string;
  when_to_choose: string;
  tradeoffs: string;
}

export interface ArchitectCoherenceItem {
  entity: string;
  customer_feature: string;
  valid: boolean;
}

export interface ArchitectPromptOutput {
  ambiguities_flagged: string[];
  assumptions_and_non_goals: string;
  tech_stack_primary: TechStackOption;
  tech_stack_alternatives: ArchitectTechStackAlternative[];
  data_model: string;
  api_design: string;
  security: string;
  scalability: string;
  extensibility_notes: string;
  coherence_check: ArchitectCoherenceItem[];
}

// CRAFT Builder Output
export interface BuilderFileCoherence {
  path: string;
  customer_feature: string;
  valid: boolean;
}

export interface BuilderEndpointCoherence {
  path: string;
  calling_component: string;
  valid: boolean;
}

export interface BuilderPromptOutput {
  ambiguities_flagged: string[];
  assumptions_and_non_goals: string;
  file_structure: string;
  component_breakdown: string;
  backend_endpoints: string;
  database_schema: string;
  step_by_step_build_order: string;
  testing_strategy: string;
  deployment_checklist: string;
  coherence_check: {
    files: BuilderFileCoherence[];
    endpoints: BuilderEndpointCoherence[];
  };
}

// Combined Build Response
export interface BuildResponse {
  blueprint: SolutionBlueprint;
  architectPrompt: ArchitectPromptOutput;
  builderPrompt: BuilderPromptOutput;
  meta: {
    generatedAt: string;
    modelUsed: string;
    estimatedBuildTime?: string;
    mode?: 'b' | 'c';
  };
}
