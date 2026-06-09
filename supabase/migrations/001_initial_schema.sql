-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    niche VARCHAR(120) NOT NULL,
    geography VARCHAR(100) NOT NULL DEFAULT 'United States',
    client_type VARCHAR(100),
    price_range_min INTEGER,
    price_range_max INTEGER,
    price_model VARCHAR(20) CHECK (price_model IN ('retainer', 'project', 'both')),
    saturation_preference SMALLINT NOT NULL DEFAULT 5 CHECK (saturation_preference BETWEEN 1 AND 10),
    report_count SMALLINT NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    report_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (report_status IN ('pending', 'generating', 'complete', 'error')),
    opportunity_score_average SMALLINT CHECK (opportunity_score_average BETWEEN 0 AND 100),
    raw_input JSONB NOT NULL,
    final_markdown TEXT
);

-- Service models table
CREATE TABLE IF NOT EXISTS service_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    service_name VARCHAR(200) NOT NULL,
    provider_name VARCHAR(200) NOT NULL,
    provider_url TEXT NOT NULL,
    proof_url TEXT,
    target_customer TEXT NOT NULL,
    problem_solved TEXT NOT NULL,
    ai_automation_usage TEXT NOT NULL,
    pricing_model VARCHAR(50) NOT NULL,
    estimated_price_range VARCHAR(100),
    evergreen_demand_reason TEXT NOT NULL,
    replicability_reason TEXT NOT NULL,
    demand_evidence TEXT NOT NULL,
    saturation_score SMALLINT CHECK (saturation_score BETWEEN 1 AND 10),
    saturation_reasoning TEXT NOT NULL,
    roi_potential TEXT NOT NULL,
    differentiation_opportunities TEXT NOT NULL,
    replication_difficulty SMALLINT CHECK (replication_difficulty BETWEEN 1 AND 10),
    suggested_stack TEXT NOT NULL,
    risks TEXT NOT NULL,
    opportunity_score SMALLINT CHECK (opportunity_score BETWEEN 0 AND 100),
    sort_order SMALLINT NOT NULL DEFAULT 0
);

-- Sources table
CREATE TABLE IF NOT EXISTS sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_model_id UUID NOT NULL REFERENCES service_models(id) ON DELETE CASCADE,
    source_url TEXT NOT NULL,
    source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('provider', 'case_study', 'testimonial', 'pricing', 'demand_signal', 'competitor', 'other')),
    claim_supported TEXT NOT NULL,
    confidence_level VARCHAR(20) NOT NULL CHECK (confidence_level IN ('high', 'medium', 'low', 'assumption')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(report_status);
CREATE INDEX IF NOT EXISTS idx_service_models_report_id ON service_models(report_id);
CREATE INDEX IF NOT EXISTS idx_sources_service_model_id ON sources(service_model_id);

-- Row Level Security (RLS)
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated users
CREATE POLICY "Users can view their own reports" ON reports
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reports" ON reports
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reports" ON reports
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reports" ON reports
    FOR DELETE USING (auth.uid() = user_id);

-- Service models and sources inherit access via report ownership
CREATE POLICY "Users can view their service models" ON service_models
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM reports WHERE reports.id = service_models.report_id AND reports.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view their sources" ON sources
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM service_models sm
            JOIN reports r ON r.id = sm.report_id
            WHERE sm.id = sources.service_model_id AND r.user_id = auth.uid()
        )
    );

-- Allow anonymous inserts for non-auth MVP
CREATE POLICY "Allow anonymous inserts" ON reports
    FOR INSERT WITH CHECK (true);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
