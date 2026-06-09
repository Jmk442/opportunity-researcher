'use client';

import { useState } from 'react';
import { ServiceModel } from '@/types';
import { Button } from '@/components/ui/Button';
import { SolutionBuilder } from './SolutionBuilder';
import { Wrench, FileText, Code } from 'lucide-react';

type BuildMode = 'b' | 'c';

interface BuildButtonProps {
  model: ServiceModel;
}

export function BuildButton({ model }: BuildButtonProps) {
  const [selectedMode, setSelectedMode] = useState<BuildMode>('c');
  const [showBuilder, setShowBuilder] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<any>(null);

  const handleBuild = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceModel: model, mode: selectedMode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Build failed');
      }

      setSolution(data.solution);
      setShowBuilder(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Build failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Mode Selector */}
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedMode('b')}
            className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
              selectedMode === 'b'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            aria-pressed={selectedMode === 'b'}
          >
            <FileText className="h-4 w-4" />
            MODE B — Blueprint
          </button>
          <button
            onClick={() => setSelectedMode('c')}
            className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
              selectedMode === 'c'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            aria-pressed={selectedMode === 'c'}
          >
            <Code className="h-4 w-4" />
            MODE C — Starter Code
          </button>
        </div>

        {/* Build Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleBuild}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Building...
            </>
          ) : (
            <>
              <Wrench className="mr-1 h-4 w-4" />
              Build the Fix
            </>
          )}
        </Button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {selectedMode === 'b'
          ? 'MODE B: Architecture + implementation plan only. No starter code.'
          : 'MODE C: Full starter code + blueprint. Includes file structure, components, and build order.'}
      </p>

      {error && (
        <p className="mt-2 text-sm text-destructive">{error}</p>
      )}

      {showBuilder && solution && (
        <SolutionBuilder
          solution={solution}
          serviceName={model.service_name}
          onClose={() => setShowBuilder(false)}
        />
      )}
    </>
  );
}
