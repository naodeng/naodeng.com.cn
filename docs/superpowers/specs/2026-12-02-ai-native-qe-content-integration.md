# AI-Native QE Content Integration

## Intent

Use the supplied six-article series as source material for existing site drafts. The current site already has bilingual articles covering the same central topics, so the work will add only distinct, useful material and keep the existing publication schedule intact.

## Scope

- `01-local-productivity-vs-system-throughput` → `Quality-Engineering-Friction/03-ai-friction`: add the separate capacity-shift and queue example, with its assumptions kept distinct from the existing example.
- `02-ai-generation-and-verification-debt` → `AI-Testing-2026-Evidence-Update/08-test-oracle-evidence`: add a concise definition and ledger formula for unresolved verification gaps.
- `03-ai-acceptance-criteria-and-business-intent` → `AI-Testing-2026-Evidence-Update/03-evaluating-test-cases`: add information-status labels and the Example Mapping workshop connection.
- `04-quality-bottlenecks-and-flow-optimization` → `Quality-Engineering-Friction/04-management-guide`: add a bottleneck-shift example and Little’s Law with its stability and unit assumptions.
- `05-ai-productivity-and-quality-metrics` → `AI-Testing-2026-Evidence-Update/09-measuring-ai-testing-roi`: add a concise distinction between adoption, activity, productivity, and outcomes, with quality guardrails.
- `06-ai-native-quality-engineering` → `AI-Testing-2026-Evidence-Update/12-qa-competencies`: add the proposed QE principles, a lightweight tool-selection model, AI capability/context evaluation, permission boundaries, and production feedback.

Each change is applied to both language files in the existing pair.

## Constraints

- Keep every target article’s current title, frontmatter, draft status, publication date, category, tags, series, and existing media.
- Do not add separate posts or migrate the supplied PNG assets.
- Keep source examples and models labeled as teaching examples or editorial proposals; preserve their assumptions and evidence limits.
- Use visible full URLs for references and internal blog links.
- Leave all unrelated dirty workspace changes untouched.

## Review

Compare each Chinese and English pair for matching claims, assumptions, examples, limits, and sources. Review Chinese prose twice with `humanizer-zh`, then English prose once with `humanizer`. Check headings, links, image references, dates, and `draft: true`; run the site SEO check and production build.
