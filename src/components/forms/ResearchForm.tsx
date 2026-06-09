'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/Alert';
import { ReportView } from '@/components/report/ReportView';
import { ResearchReport } from '@/types';

export function ResearchForm() {
  const [niche, setNiche] = useState('');
  const [geography, setGeography] = useState('');
  const [clientType, setClientType] = useState('');
  const [priceModel, setPriceModel] = useState<'retainer' | 'project' | 'both'>('both');
  const [priceRangeMin, setPriceRangeMin] = useState<number | ''>('');
  const [priceRangeMax, setPriceRangeMax] = useState<number | ''>('');
  const [saturationPreference, setSaturationPreference] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ResearchReport | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setReport(null);

      if (!niche.trim()) {
        setError('Target industry is required');
        return;
      }

      setLoading(true);
      setAnnouncement('Generating research report, please wait...');

      try {
        const response = await fetch('/api/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            niche: niche.trim(),
            geography,
            clientType: clientType || undefined,
            priceModel,
            priceRangeMin: priceRangeMin || undefined,
            priceRangeMax: priceRangeMax || undefined,
            saturationPreference,
            reportCount: 5,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || 'Request failed');
        }

        if (data.report) {
          setReport(data.report);
          setAnnouncement(`Research report generated for ${data.report.niche}. ${data.report.service_models.length} service models found.`);
        } else {
          throw new Error('Invalid response from server');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        setError(message);
        setAnnouncement(`Error: ${message}`);
      } finally {
        setLoading(false);
      }
    },
    [niche, geography, clientType, priceModel, priceRangeMin, priceRangeMax, saturationPreference]
  );

  const handleReset = useCallback(() => {
    setReport(null);
    setError(null);
    setNiche('');
    setGeography('');
    setClientType('');
    setPriceModel('both');
    setPriceRangeMin('');
    setPriceRangeMax('');
    setSaturationPreference(5);
    setAnnouncement('Form reset. Ready for new research.');
  }, []);

  return (
    <div className="space-y-6">
      {/* Accessibility live region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Research Parameters</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="niche" className="mb-1 block text-sm font-medium">
                Target Industry / Market <span className="text-destructive">*</span>
              </label>
              <input
                id="niche"
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g., Dental Practices, E-commerce, Real Estate..."
                maxLength={120}
                required
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-describedby="niche-help"
              />
              <p id="niche-help" className="mt-1 text-xs text-muted-foreground">
                Enter the industry or market you want to research
              </p>
            </div>

            <div>
              <label htmlFor="geography" className="mb-1 block text-sm font-medium">
                Geography
              </label>
              <input
                id="geography"
                type="text"
                value={geography}
                onChange={(e) => setGeography(e.target.value)}
                placeholder="e.g., Australia, Auckland, Gun Road... or leave blank for global"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="clientType" className="mb-1 block text-sm font-medium">
                Preferred Client Type
              </label>
              <input
                id="clientType"
                type="text"
                value={clientType}
                onChange={(e) => setClientType(e.target.value)}
                placeholder="e.g., SMBs, Enterprise, Startups..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="priceModel" className="mb-1 block text-sm font-medium">
                Price Model
              </label>
              <select
                id="priceModel"
                value={priceModel}
                onChange={(e) => setPriceModel(e.target.value as 'retainer' | 'project' | 'both')}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="retainer">Monthly Retainer ($500–$5,000/mo)</option>
                <option value="project">One-Time Project ($2,000–$10,000)</option>
                <option value="both">Both</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Custom Price Range (optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={priceRangeMin}
                  onChange={(e) => setPriceRangeMin(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Min"
                  min={0}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <span className="text-muted-foreground">to</span>
                <input
                  type="number"
                  value={priceRangeMax}
                  onChange={(e) => setPriceRangeMax(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Max"
                  min={0}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="saturation" className="mb-1 block text-sm font-medium">
                Saturation Preference: {saturationPreference}/10
              </label>
              <input
                id="saturation"
                type="range"
                min={1}
                max={10}
                value={saturationPreference}
                onChange={(e) => setSaturationPreference(Number(e.target.value))}
                className="w-full accent-primary"
                aria-valuemin={1}
                aria-valuemax={10}
                aria-valuenow={saturationPreference}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Wide Open (1)</span>
                <span>Moderate (5)</span>
                <span>Saturated (10)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button type="submit" disabled={loading} size="lg" className="min-w-[140px]">
              {loading ? (
                <>
                  <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating...
                </>
              ) : (
                'Generate Report'
              )}
            </Button>
            {report && (
              <Button type="button" variant="outline" onClick={handleReset}>
                New Research
              </Button>
            )}
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </form>

      {report && <ReportView report={report} />}
    </div>
  );
}
