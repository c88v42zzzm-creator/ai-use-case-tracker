-- Allow a new AI tool, Perplexity, in use_cases.ai_tool.
-- The old check constraint (created inline in the first migration) is replaced by a new one.
-- Existing rows are not changed; every old value is still allowed, so this cannot fail on existing data.
-- Safe to run more than once.

alter table public.use_cases
  drop constraint if exists use_cases_ai_tool_check;

alter table public.use_cases
  add constraint use_cases_ai_tool_check
  check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Perplexity', 'Other'));
