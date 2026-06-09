import { describe, it, expect } from 'vitest';
import { generateMarkdownReport } from '@/lib/export/markdown';
import { generateCsvReport } from '@/lib/export/csv';
import { ResearchReport } from '@/types';

const mockReport: ResearchReport = {
  id: 'test-123',
  niche: 'Dental Practices',
  geography: 'United States',
  opportunity_score_average: 72,
  created_at: '2024-01-15T10:00:00Z',
  status: 'complete',
  service_models: [
    {
      service_name: 'AI Appointment Scheduling',
      provider_name: 'SmartSchedule AI',
      provider_url: 'https://smartschedule.example.com',
      proof_url: 'https://smartschedule.example.com/case-study',
      target_customer: 'Dental practices with 3+ chairs',
      problem_solved: '40% no-show rate reduces revenue',
      ai_automation_usage: 'NLP + calendar API integration',
      pricing_model: 'retainer',
      estimated_price_range: '$800–$2,500/month',
      evergreen_demand_reason: 'Scheduling is perpetual need',
      replicability_reason: 'Can build with Make.com + OpenAI',
      demand_evidence: '10K+ monthly searches for dental scheduling software',
      saturation_score: 5,
      saturation_reasoning: 'Many tools but few AI-first agencies',
      roi_potential: 'Reduces no-shows 30% in 60 days',
      differentiation_opportunities: 'Hyper-local dental focus + compliance training',
      replication_difficulty: 4,
      suggested_stack: 'Make.com, OpenAI GPT-4, Calendly API, Twilio',
      risks: 'HIPAA compliance requirements; API rate limits',
      opportunity_score: 75,
      sources: [{
        source_url: 'https://smartschedule.example.com',
        source_type: 'provider',
        claim_supported: 'Provider offers AI scheduling',
        confidence_level: 'medium',
      }],
    },
  ],
};

describe('generateMarkdownReport', () => {
  it('includes report niche in header', () => {
    const md = generateMarkdownReport(mockReport);
    expect(md).toContain('Dental Practices');
  });

  it('includes service model details', () => {
    const md = generateMarkdownReport(mockReport);
    expect(md).toContain('AI Appointment Scheduling');
    expect(md).toContain('SmartSchedule AI');
  });

  it('includes sources section', () => {
    const md = generateMarkdownReport(mockReport);
    expect(md).toContain('Sources & Evidence');
  });

  it('includes disclaimer footer', () => {
    const md = generateMarkdownReport(mockReport);
    expect(md).toContain('Verify all provider URLs');
  });
});

describe('generateCsvReport', () => {
  it('includes header row', () => {
    const csv = generateCsvReport(mockReport);
    expect(csv).toContain('Service Name');
    expect(csv).toContain('Provider Name');
    expect(csv).toContain('Opportunity Score');
  });

  it('includes service data', () => {
    const csv = generateCsvReport(mockReport);
    expect(csv).toContain('AI Appointment Scheduling');
    expect(csv).toContain('SmartSchedule AI');
  });

  it('properly escapes commas in fields', () => {
    const reportWithCommas: ResearchReport = {
      ...mockReport,
      service_models: [{
        ...mockReport.service_models[0],
        problem_solved: 'Revenue loss, staffing issues, and patient retention',
      }],
    };
    const csv = generateCsvReport(reportWithCommas);
    const lines = csv.split('\n');
    const dataLine = lines[1];
    expect(dataLine).toContain('"Revenue loss, staffing issues, and patient retention"');
  });
});
