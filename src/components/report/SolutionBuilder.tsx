'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Copy, X, Check, AlertTriangle } from 'lucide-react';

interface SolutionBuilderProps {
  solution: any;
  serviceName: string;
  onClose: () => void;
}

type Tab = 'blueprint' | 'architect' | 'builder';

export function SolutionBuilder({ solution, serviceName, onClose }: SolutionBuilderProps) {
  const [activeTab, setActiveTab] = useState<Tab>('blueprint');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Failed to copy');
    }
  };

  const hasAmbiguities =
    solution.blueprint?.ambiguities_flagged?.length > 0 ||
    solution.architectPrompt?.ambiguities_flagged?.length > 0 ||
    solution.builderPrompt?.ambiguities_flagged?.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-background shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background p-4">
          <div>
            <h2 className="text-xl font-bold">Build the Fix: {serviceName}</h2>
            <p className="text-sm text-muted-foreground">
              Generated {new Date(solution.meta.generatedAt).toLocaleString()}
              {solution.meta.estimatedBuildTime && ` · Est. build time: ${solution.meta.estimatedBuildTime}`}
              {solution.meta?.mode && ` · MODE ${solution.meta.mode.toUpperCase()}`}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Ambiguity Warning Banner */}
        {hasAmbiguities && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="text-sm">
              <span className="font-semibold">Ambiguities detected:</span> The AI flagged unclear areas in this solution.
              Review the &quot;Ambiguities Flagged&quot; section before acting.
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b">
          {(['blueprint', 'architect', ...(solution.meta?.mode === 'b' ? [] : ['builder'])] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab === 'blueprint' && 'Solution Blueprint'}
              {tab === 'architect' && 'Architect Spec'}
              {tab === 'builder' && 'Builder Plan'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'blueprint' && <BlueprintTab blueprint={solution.blueprint} />}
          {activeTab === 'architect' && (
            <ArchitectTab
              architect={solution.architectPrompt}
              onCopy={(text) => copyToClipboard(text)}
              copied={copied}
            />
          )}
          {activeTab === 'builder' && (
            solution.meta?.mode === 'b' ? (
              <div className="rounded-md border bg-muted p-6 text-center">
                <p className="text-lg font-medium text-muted-foreground">MODE B — Builder Plan Not Generated</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  You selected MODE B (Blueprint only). Switch to MODE C to generate the full starter code + builder plan.
                </p>
              </div>
            ) : (
              <BuilderTab
                builder={solution.builderPrompt}
                onCopy={(text) => copyToClipboard(text)}
                copied={copied}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Blueprint Tab ─── */
function BlueprintTab({ blueprint }: { blueprint: any }) {
  if (!blueprint) return null;

  return (
    <div className="space-y-6">
      {blueprint.ambiguities_flagged?.length > 0 && (
        <AmbiguityCard items={blueprint.ambiguities_flagged} />
      )}

      <SectionCard title="Business Plan" content={blueprint.business_plan} />
      <SectionCard title="Pricing Model" content={blueprint.pricing_model} />
      <SectionCard title="Delivery Method" content={blueprint.delivery_method} />
      <SectionCard title="Go-to-Market Strategy" content={blueprint.go_to_market_strategy} />
      <SectionCard title="First 30 Days" content={blueprint.first_30_days_plan} />
      <SectionCard title="Risks & Mitigations" content={blueprint.risks_and_mitigations} />

      {blueprint.coherence_check?.length > 0 && (
        <CoherenceCard items={blueprint.coherence_check} />
      )}

      {blueprint.assumptions?.length > 0 && (
        <AssumptionsCard items={blueprint.assumptions} />
      )}
    </div>
  );
}

/* ─── Architect Tab ─── */
function ArchitectTab({ architect, onCopy, copied }: { architect: any; onCopy: (t: string) => void; copied: boolean }) {
  if (!architect) return null;

  const fullText = `=== CRAFT: ARCHITECT SPEC ===

Assumptions & Non-Goals:
${architect.assumptions_and_non_goals}

Primary Stack: ${architect.tech_stack_primary?.name}
Why: ${architect.tech_stack_primary?.why}
Tradeoffs: ${architect.tech_stack_primary?.tradeoffs}

Alternatives:
${(architect.tech_stack_alternatives || []).map((a: any) => `- ${a.name}: ${a.when_to_choose}. Tradeoffs: ${a.tradeoffs}`).join('\n')}

Data Model:
${architect.data_model}

API Design:
${architect.api_design}

Security:
${architect.security}

Scalability:
${architect.scalability}

Extensibility:
${architect.extensibility_notes}`;

  return (
    <div className="space-y-4">
      {architect.ambiguities_flagged?.length > 0 && (
        <AmbiguityCard items={architect.ambiguities_flagged} />
      )}

      <div className="flex items-center justify-between">
        <Badge variant="secondary">Hand this to your Architect AI</Badge>
        <Button variant="outline" size="sm" onClick={() => onCopy(fullText)}>
          {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy Full Spec'}
        </Button>
      </div>

      {/* Tech Stack */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Primary Stack</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="font-medium">{architect.tech_stack_primary?.name}</span></p>
          <p className="text-muted-foreground">{architect.tech_stack_primary?.why}</p>
          <p className="text-destructive">Tradeoffs: {architect.tech_stack_primary?.tradeoffs}</p>
        </CardContent>
      </Card>

      {architect.tech_stack_alternatives?.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold">Alternatives</h3>
          {architect.tech_stack_alternatives.map((alt: any, i: number) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{alt.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p><span className="font-medium">When to choose:</span> {alt.when_to_choose}</p>
                <p className="text-destructive">Tradeoffs: {alt.tradeoffs}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <SectionCard title="Assumptions & Non-Goals" content={architect.assumptions_and_non_goals} />
      <SectionCard title="Data Model" content={architect.data_model} />
      <SectionCard title="API Design" content={architect.api_design} />
      <SectionCard title="Security" content={architect.security} />
      <SectionCard title="Scalability" content={architect.scalability} />
      <SectionCard title="Extensibility Notes" content={architect.extensibility_notes} />

      {architect.coherence_check?.length > 0 && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Coherence Check</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {architect.coherence_check.map((item: any, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className={item.valid ? 'text-emerald-600' : 'text-destructive'}>
                    {item.valid ? '✓' : '✗'}
                  </span>
                  <span>
                    <span className="font-medium">{item.entity}</span> → {item.customer_feature}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ─── Builder Tab ─── */
function BuilderTab({ builder, onCopy, copied }: { builder: any; onCopy: (t: string) => void; copied: boolean }) {
  if (!builder) return null;

  const fullText = `=== CRAFT: BUILDER PLAN ===

Assumptions & Non-Goals:
${builder.assumptions_and_non_goals}

File Structure:
${builder.file_structure}

Components:
${builder.component_breakdown}

Backend Endpoints:
${builder.backend_endpoints}

Database Schema:
${builder.database_schema}

Build Order:
${builder.step_by_step_build_order}

Testing Strategy:
${builder.testing_strategy}

Deployment Checklist:
${builder.deployment_checklist}`;

  return (
    <div className="space-y-4">
      {builder.ambiguities_flagged?.length > 0 && (
        <AmbiguityCard items={builder.ambiguities_flagged} />
      )}

      <div className="flex items-center justify-between">
        <Badge variant="secondary">Hand this to your Builder AI</Badge>
        <Button variant="outline" size="sm" onClick={() => onCopy(fullText)}>
          {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy Full Plan'}
        </Button>
      </div>

      <SectionCard title="Assumptions & Non-Goals" content={builder.assumptions_and_non_goals} />
      <SectionCard title="File Structure" content={builder.file_structure} />
      <SectionCard title="Component Breakdown" content={builder.component_breakdown} />
      <SectionCard title="Backend Endpoints" content={builder.backend_endpoints} />
      <SectionCard title="Database Schema" content={builder.database_schema} />
      <SectionCard title="Step-by-Step Build Order" content={builder.step_by_step_build_order} />
      <SectionCard title="Testing Strategy" content={builder.testing_strategy} />
      <SectionCard title="Deployment Checklist" content={builder.deployment_checklist} />

      {builder.coherence_check?.files?.length > 0 && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">File Coherence Check</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {builder.coherence_check.files.map((item: any, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className={item.valid ? 'text-emerald-600' : 'text-destructive'}>
                    {item.valid ? '✓' : '✗'}
                  </span>
                  <span>
                    <code className="rounded bg-muted px-1 text-xs">{item.path}</code> → {item.customer_feature}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {builder.coherence_check?.endpoints?.length > 0 && (
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Endpoint Coherence Check</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {builder.coherence_check.endpoints.map((item: any, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className={item.valid ? 'text-emerald-600' : 'text-destructive'}>
                    {item.valid ? '✓' : '✗'}
                  </span>
                  <span>
                    <code className="rounded bg-muted px-1 text-xs">{item.path}</code> → {item.calling_component}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ─── Shared UI Components ─── */
function SectionCard({ title, content }: { title: string; content: string }) {
  if (!content || content.trim() === '') return null;
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {content}
        </div>
      </CardContent>
    </Card>
  );
}

function AmbiguityCard({ items }: { items: string[] }) {
  return (
    <Card className="border-l-4 border-l-amber-500">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base text-amber-800">
          <AlertTriangle className="h-4 w-4" />
          Ambiguities Flagged by AI
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="list-disc space-y-1 pl-4 text-sm text-amber-800">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function CoherenceCard({ items }: { items: any[] }) {
  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Coherence Check</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 text-sm">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className={item.confidence === 'high' ? 'text-emerald-600' : item.confidence === 'medium' ? 'text-amber-600' : 'text-destructive'}>
                {item.confidence === 'high' ? '✓' : item.confidence === 'medium' ? '◐' : '✗'}
              </span>
              <span>
                <span className="font-medium">{item.claim}</span>
                <span className="text-muted-foreground"> — Evidence: {item.evidence}</span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function AssumptionsCard({ items }: { items: string[] }) {
  return (
    <Card className="border-l-4 border-l-gray-400">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Assumptions</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
