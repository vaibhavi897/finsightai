-- ═══════════════════════════════════════════════════════════════════
-- FinSight AI — ai_insights table migration
-- Adds structured columns for Gemini AI insights persistence.
-- Safe to run multiple times (uses IF NOT EXISTS / column checks).
-- ═══════════════════════════════════════════════════════════════════

-- Add structured insight columns
ALTER TABLE ai_insights
  ADD COLUMN IF NOT EXISTS summary TEXT AFTER insight_text,
  ADD COLUMN IF NOT EXISTS recommendations JSON AFTER summary,
  ADD COLUMN IF NOT EXISTS risks JSON AFTER recommendations,
  ADD COLUMN IF NOT EXISTS budget_advice TEXT AFTER risks,
  ADD COLUMN IF NOT EXISTS saving_opportunities TEXT AFTER budget_advice,
  ADD COLUMN IF NOT EXISTS goal_suggestion TEXT AFTER saving_opportunities,
  ADD COLUMN IF NOT EXISTS is_latest TINYINT(1) NOT NULL DEFAULT 0 AFTER goal_suggestion;
