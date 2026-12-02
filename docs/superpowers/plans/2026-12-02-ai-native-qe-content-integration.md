# AI-Native QE Content Integration Plan

> **For agentic workers:** Use the content review workflow in `docs/standards/blog-article-writing-review.md`; edit the existing bilingual drafts in place.

**Goal:** Merge distinct material from the supplied AI-Native QE package into six existing bilingual drafts without adding duplicate posts or changing their schedule.

**Architecture:** Keep the existing article files, metadata, navigation, and media. Add only source-supported concepts, examples, or evaluation guidance to the closest existing Chinese and English pair, then review the final pairs against the site standard.

**Tech Stack:** Astro blog MDX, existing Markdown/frontmatter conventions, `blog-series-drafting`, `humanizer-zh`, and `humanizer`.

**Spec:** `docs/superpowers/specs/2026-12-02-ai-native-qe-content-integration.md`

## Global Constraints

- Preserve all existing draft dates and `draft: true` status.
- Keep paired Chinese and English claims, limits, examples, and references aligned.
- Do not add new posts or copy supplied images into the repository.
- Preserve unrelated pre-existing workspace changes.
- Report checks separately; do not describe a local build as publication or deployment.

## Review Focus

- Separate the two capacity examples so their assumptions are not combined.
- Keep the verification-debt formula labeled as an editorial ledger model, not a standard.
- Keep requirement states distinct from confirmed business requirements.
- State Little’s Law conditions and use matching time units.
- Distinguish AI adoption/activity from productivity and outcomes.
- Label the AI-Native QE principles and permission levels as proposed guidance.

### Task 1: Add source-specific flow and evidence guidance

**Files:** Modify the Chinese and English pairs for `03-ai-friction`, `08-test-oracle-evidence`, and `03-evaluating-test-cases`.

- [x] Add the independent capacity/queue example, verification-debt model, and requirement-information states to their mapped articles.
- [x] Add the Example Mapping reference and preserve the boundary that unresolved rules are not requirements.
- [x] Review both language versions for matching numbers, assumptions, labels, and outcomes.

### Task 2: Add flow, metrics, and QE capability guidance

**Files:** Modify the Chinese and English pairs for `04-management-guide`, `09-measuring-ai-testing-roi`, and `12-qa-competencies`.

- [x] Add the bottleneck-shift and stable-flow example, with a primary source for Little’s Law.
- [x] Add the measurement taxonomy and quality guardrails without repeating the existing ROI experiment.
- [x] Add proposed QE principles, evaluation/context lifecycle, permission boundaries, and production feedback without presenting them as standards.
- [x] Review both language versions and visible URLs.

### Task 3: Apply editorial and site review

**Files:** The 12 target MDX files from Tasks 1 and 2.

- [x] Complete two Chinese `humanizer-zh` passes and one English `humanizer` pass on the updated prose.
- [x] Compare each bilingual pair for facts, status, scope, and link parity.
- [x] Confirm titles, frontmatter, dates, draft flags, image references, and internal navigation remain valid.
- [x] Run `npm run seo:check` and `npm run build`; inspect the final target-only diff while preserving unrelated changes.
