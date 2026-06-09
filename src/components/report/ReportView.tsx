'use client';

import { ResearchReport } from '@/types';
import { ServiceModelCard } from './ServiceModelCard';
import { ExportActions } from './ExportActions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { scoreColor } from '@/lib/utils/formatters';

interface ReportViewProps {
  report: ResearchReport;
}

export function ReportView({ report }: ReportViewProps) {
  return (
    <div className="space-y-6">
      {/* Report Summary Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">{report.niche}</CardTitle>
              <p className="text-sm text-muted-foreground">{report.geography}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className={`rounded-full border px-4 py-2 text-sm font-semibold ${scoreColor(report.opportunity_score_average)}`}>
                Avg Score: {report.opportunity_score_average}/100
              </div>
              <ExportActions report={report} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {report.service_models.length} AI-powered service models identified
          </p>
        </CardContent>
      </Card>

      {/* Service Model Cards */}
      <div className="space-y-6" role="region" aria-label="Research report results">
        {report.service_models.map((model, index) => (
          <ServiceModelCard key={`${model.service_name}-${index}`} model={model} index={index} />
        ))}
      </div>
    </div>
  );
}
