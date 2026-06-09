'use client';

import { ResearchReport } from '@/types';
import { Button } from '@/components/ui/Button';
import { generateMarkdownReport } from '@/lib/export/markdown';
import { generateCsvReport } from '@/lib/export/csv';
import { FileText, Download } from 'lucide-react';

interface ExportActionsProps {
  report: ResearchReport;
}

export function ExportActions({ report }: ExportActionsProps) {
  const handleExportMarkdown = () => {
    const markdown = generateMarkdownReport(report);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-opportunity-report-${report.niche.toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = generateCsvReport(report);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-opportunity-report-${report.niche.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const summary = report.service_models
      .map(
        (m, i) =>
          `${i + 1}. ${m.service_name} (${m.provider_name}) — Score: ${m.opportunity_score}/100, Saturation: ${m.saturation_score}/10`
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      alert('Summary copied to clipboard');
    } catch {
      alert('Failed to copy summary');
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleExportMarkdown}
        aria-label="Export report as Markdown"
      >
        <FileText className="mr-1 h-4 w-4" />
        Markdown
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleExportCsv}
        aria-label="Export report as CSV"
      >
        <Download className="mr-1 h-4 w-4" />
        CSV
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleCopySummary}
        aria-label="Copy summary to clipboard"
      >
        Copy Summary
      </Button>
    </div>
  );
}
