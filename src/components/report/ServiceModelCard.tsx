'use client';

import { useState } from 'react';
import { ServiceModel } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { scoreColor, saturationColor, saturationLabel } from '@/lib/utils/formatters';
import { SOURCE_TYPE_LABELS, CONFIDENCE_LEVELS } from '@/lib/constants';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { BuildButton } from './BuildButton';

interface ServiceModelCardProps {
  model: ServiceModel;
  index: number;
}

export function ServiceModelCard({ model, index }: ServiceModelCardProps) {
  const [expanded, setExpanded] = useState(false);

  const highConfidenceSources = model.sources.filter(
    (s) => s.confidence_level === 'high' || s.confidence_level === 'medium'
  );
  const assumptionSources = model.sources.filter((s) => s.confidence_level === 'assumption');

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {index + 1}
              </span>
              <CardTitle className="text-xl">{model.service_name}</CardTitle>
            </div>
            <CardDescription>
              <a
                href={model.provider_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                {model.provider_name}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={model.opportunity_score >= 70 ? 'success' : model.opportunity_score >= 50 ? 'warning' : 'destructive'}>
              Score: {model.opportunity_score}
            </Badge>
            <Badge variant="info">{model.pricing_model}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Key Info Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Target Customer</h4>
            <p className="mt-1 text-sm">{model.target_customer}</p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price Range</h4>
            <p className="mt-1 text-sm">{model.estimated_price_range || 'Not publicly available'}</p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Saturation</h4>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${saturationColor(model.saturation_score)}`}
                  style={{ width: `${model.saturation_score * 10}%` }}
                />
              </div>
              <span className="text-sm font-medium">{model.saturation_score}/10</span>
              <span className="text-xs text-muted-foreground">({saturationLabel(model.saturation_score)})</span>
            </div>
          </div>
        </div>

        {/* Problem & AI Usage */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Problem Solved</h4>
            <p className="mt-1 text-sm leading-relaxed">{model.problem_solved}</p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">AI / Automation Stack</h4>
            <p className="mt-1 text-sm leading-relaxed">{model.ai_automation_usage}</p>
          </div>
        </div>

        {/* Expandable Details */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center justify-center gap-1 rounded-md border border-dashed py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-expanded={expanded}
          aria-controls={`details-${index}`}
        >
          {expanded ? (
            <>
              Collapse Details <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Expand Full Details <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>

        {expanded && (
          <div id={`details-${index}`} className="space-y-4 border-t pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Evergreen Demand</h4>
                <p className="mt-1 text-sm leading-relaxed">{model.evergreen_demand_reason}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Replicability</h4>
                <p className="mt-1 text-sm leading-relaxed">{model.replicability_reason}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Demand Evidence</h4>
              <p className="mt-1 text-sm leading-relaxed">{model.demand_evidence}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">ROI Potential</h4>
                <p className="mt-1 text-sm leading-relaxed">{model.roi_potential}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Differentiation</h4>
                <p className="mt-1 text-sm leading-relaxed">{model.differentiation_opportunities}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Suggested Stack</h4>
              <p className="mt-1 text-sm leading-relaxed">{model.suggested_stack}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Replication Difficulty</h4>
                <p className="mt-1 text-sm">{model.replication_difficulty}/10</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-destructive">Risks / Watchpoints</h4>
                <p className="mt-1 text-sm leading-relaxed text-destructive">{model.risks}</p>
              </div>
            </div>

            {/* Sources Table */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sources & Evidence ({model.sources.length})
                {assumptionSources.length > 0 && (
                  <span className="ml-2 text-amber-600">({assumptionSources.length} assumption{assumptionSources.length > 1 ? 's' : ''})</span>
                )}
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Type</th>
                      <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Claim</th>
                      <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Confidence</th>
                      <th className="py-2 text-left font-medium text-muted-foreground">Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {model.sources.map((source, sIdx) => (
                      <tr key={sIdx} className="border-b last:border-0">
                        <td className="py-2 pr-4 align-top">{SOURCE_TYPE_LABELS[source.source_type]}</td>
                        <td className="py-2 pr-4 align-top">{source.claim_supported}</td>
                        <td className="py-2 pr-4 align-top">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
                              source.confidence_level === 'high'
                                ? 'bg-emerald-100 text-emerald-800'
                                : source.confidence_level === 'medium'
                                ? 'bg-blue-100 text-blue-800'
                                : source.confidence_level === 'low'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {CONFIDENCE_LEVELS[source.confidence_level]}
                          </span>
                        </td>
                        <td className="py-2 align-top">
                          <a
                            href={source.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Source
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {model.proof_url && (
              <div>
                <a
                  href={model.proof_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
                >
                  <ExternalLink className="h-4 w-4" />
                  View Case Study / Proof
                </a>
              </div>
            )}

            <div className="border-t pt-4">
              <BuildButton model={model} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
