import type { Lang } from "@/i18n";

export interface DshQaLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface DshQaFeature {
  icon: string;
  title: string;
  description: string;
}

export interface DshQaShowcaseItem {
  image: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  description: string;
}

export interface DshQaFlowStage {
  title: string;
  description: string;
  status: "NEUTRAL" | "PASS" | "WARN" | "BLOCK";
}

export interface DshQaInstallMode {
  id: "install-plugin" | "install-standalone";
  title: string;
  description: string;
  commands: string[];
}

export interface DshQaReleaseFact {
  version: string;
  publishedAt: string;
  url: string;
}

export interface DshQaReleaseContent {
  summary: string;
  changes: string[];
}

export type DshQaRelease = DshQaReleaseFact & DshQaReleaseContent;

export interface DshQaSiteCopy {
  meta: { title: string; description: string };
  hero: { title: string; summary: string; actions: DshQaLink[]; latestRelease: DshQaReleaseFact };
  labels: {
    features: string;
    showcase: string;
    flow: string;
    install: string;
    ecosystem: string;
    releaseNotes: string;
    releaseLink: string;
    commandLabel: string;
  };
  features: DshQaFeature[];
  showcase: DshQaShowcaseItem[];
  deliveryFlow: DshQaFlowStage[];
  installModes: DshQaInstallMode[];
  ecosystemLinks: DshQaLink[];
  releases: DshQaRelease[];
}

export const DSH_QA_RELEASE_FACTS: DshQaReleaseFact[] = [
  { version: "v0.8.1", publishedAt: "2026-12-13", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.8.1" },
  { version: "v0.8.0", publishedAt: "2026-12-01", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.8.0" },
  { version: "v0.7.6", publishedAt: "2026-11-26", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.7.6" },
  { version: "v0.7.5", publishedAt: "2026-11-11", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.7.5" },
  { version: "v0.7.3", publishedAt: "2026-10-20", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.7.3" },
  { version: "v0.7.2", publishedAt: "2026-09-30", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.7.2" },
  { version: "v0.7.1", publishedAt: "2026-09-28", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.7.1" },
  { version: "v0.7.0", publishedAt: "2026-09-28", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.7.0" },
  { version: "v0.6.3", publishedAt: "2026-09-25", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.6.3" },
  { version: "v0.6.2", publishedAt: "2026-09-25", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.6.2" },
  { version: "v0.6.1", publishedAt: "2026-09-25", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.6.1" },
  { version: "v0.6.0", publishedAt: "2026-09-24", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.6.0" },
  { version: "v0.5.4", publishedAt: "2026-09-24", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.5.4" },
  { version: "v0.5.3", publishedAt: "2026-09-23", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.5.3" },
  { version: "v0.5.2", publishedAt: "2026-09-23", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.5.2" },
  { version: "v0.5.1", publishedAt: "2026-09-22", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.5.1" },
  { version: "v0.5.0", publishedAt: "2026-09-21", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.5.0" },
  { version: "v0.4.1", publishedAt: "2026-09-15", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.4.1" },
  { version: "v0.4.0", publishedAt: "2026-09-15", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.4.0" },
  { version: "v0.3.1", publishedAt: "2026-09-11", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.3.1" },
  { version: "v0.3.0", publishedAt: "2026-09-11", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.3.0" },
  { version: "v0.2.0", publishedAt: "2026-09-01", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.2.0" },
  { version: "v0.1.8", publishedAt: "2026-08-26", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.8" },
  { version: "v0.1.7", publishedAt: "2026-08-25", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.7" },
  { version: "v0.1.6", publishedAt: "2026-08-25", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.6" },
  { version: "v0.1.5", publishedAt: "2026-08-24", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.5" },
  { version: "v0.1.4", publishedAt: "2026-08-20", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.4" },
  { version: "v0.1.3", publishedAt: "2026-08-19", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.3" },
  { version: "v0.1.2", publishedAt: "2026-08-19", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.2" },
  { version: "v0.1.1", publishedAt: "2026-08-19", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.1" },
  { version: "v0.1.0", publishedAt: "2026-08-19", url: "https://github.com/naodeng/dsh-qa/releases/tag/v0.1.0" },
];

function releases(content: DshQaReleaseContent[]): DshQaRelease[] {
  return DSH_QA_RELEASE_FACTS.map((fact, index) => ({ ...fact, ...content[index] }));
}

export const DSH_QA_SITE: Record<Lang, DshQaSiteCopy> = {
  en: {
    meta: { title: "dsh-qa · QA Workbench", description: "A local-first QA workbench for DeepSeek Harness. Keep project planning, controlled runs, traceable evidence, and delivery decisions in one workspace." },
    hero: {
      title: "dsh-qa · QA Workbench",
      summary: "A local-first QA workbench for DeepSeek Harness. Manage projects and evidence standalone; use the Harness plugin for native DSH sessions.",
      actions: [
        { label: "View on GitHub", href: "https://github.com/naodeng/dsh-qa", external: true },
        { label: "Install DSH plugin", href: "#install-plugin" },
        { label: "Run standalone", href: "#install-standalone" },
      ],
      latestRelease: DSH_QA_RELEASE_FACTS[0],
    },
    labels: { features: "Capability map", showcase: "QA Workbench in practice", flow: "Evidence-led delivery flow", install: "Install and run", ecosystem: "Explore the QA ecosystem", releaseNotes: "Release notes", releaseLink: "View GitHub Release", commandLabel: "Command" },
    features: [
      { icon: "account_tree", title: "Projects and iterations", description: "Organize projects, iterations, milestones, kanban work, calendars, and local QA materials in one workspace." },
      { icon: "smart_toy", title: "AI collaboration", description: "In plugin mode, use native DSH sessions to draft requirements, cases, defects, reports, and QA knowledge without a second model configuration." },
      { icon: "folder_lock", title: "Local-first evidence", description: "Keep operational QA data on your machine and preserve traceable source snapshots, plans, runs, and evidence packages." },
      { icon: "verified_user", title: "Quality control", description: "Review risks, controlled execution, evidence, regressions, and delivery gates with accountable human decisions." },
    ],
    showcase: [
      { image: "/images/projects/dsh-qa/home.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa home dashboard", title: "Home dashboard", description: "See active projects, overdue work, schedules, and recent QA activity at a glance." },
      { image: "/images/projects/dsh-qa/board.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa project board", title: "Project board", description: "Move projects through QA stages with a visual board that keeps risks and ownership visible." },
      { image: "/images/projects/dsh-qa/project-detail.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa project detail", title: "Project detail", description: "Keep scope, stages, local files, team context, and the project timeline together." },
      { image: "/images/projects/dsh-qa/calendar.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa work calendar", title: "Work calendar", description: "Plan reviews, releases, and milestones on a calendar that stays tied to QA work." },
      { image: "/images/projects/dsh-qa/test-mode.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa test mode", title: "Test mode", description: "Work with native DSH sessions, project context, and installed capabilities in one testing surface." },
      { image: "/images/projects/dsh-qa/skills.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa QA Skills catalog", title: "QA Skills", description: "Browse, install, and manage task-focused QA capabilities directly from the workbench." },
    ],
    deliveryFlow: [
      { title: "Scope", description: "Capture requirements, risks, source snapshots, and acceptance criteria.", status: "NEUTRAL" },
      { title: "Plan", description: "Review a test plan and an immutable execution configuration.", status: "NEUTRAL" },
      { title: "Execute", description: "Run the approved plan in a controlled local environment.", status: "NEUTRAL" },
      { title: "Evidence", description: "Archive verified evidence, analyse failures, and compare regressions.", status: "NEUTRAL" },
      { title: "Gate", description: "PASS can proceed; WARN and BLOCK require review. Exceptions never turn BLOCK into PASS.", status: "PASS" },
    ],
    installModes: [
      { id: "install-plugin", title: "Use inside DeepSeek Harness", description: "Install dsh-qa into the same DSH web profile you use, then restart the DSH Web UI so the plugin loads.", commands: ["npx @deepseek-ai/dsh plugin --profile web add dsh-qa"] },
      { id: "install-standalone", title: "Install the local workbench", description: "Install the standalone workbench for local projects, boards, and calendars. Native DSH sessions, models, skills, and commands remain available through the plugin mode.", commands: ["npm install -g dsh-qa"] },
    ],
    ecosystemLinks: [
      { label: "dsh-qa on GitHub", href: "https://github.com/naodeng/dsh-qa", external: true },
      { label: "QA Skills", href: "/en/qaskills/" },
      { label: "QA Prompts", href: "/en/prompts/" },
      { label: "Model catalog 404 postmortem", href: "/en/blog/ai-testing/dsh-qa-harness-model-catalog-404-pure-chat/" },
    ],
    releases: releases([
      {
        summary: "Fixed the model catalog 404 on the home page in DeepSeek Harness 0.3.0-rc.1.",
        changes: [
          "Switched from the retired session/modelCatalog endpoint to models/catalog and updated the compatibility label in Settings.",
          "Reorganized the English and Chinese READMEs and documented the compatibility review and real-host tests.",
          "321 unit and API tests, 192 Chromium E2E tests and 6 QA smoke tests on dsh-v0.3.0-rc.1 passed.",
          "npm pack --dry-run and git diff --check passed.",
        ],
      },
      { summary: "Redesigned the workbench for desktop, tablet, and mobile, with a command palette, unified creation, richer project context, and flexible calendar and Skills views.", changes: ["Redesigned the dashboard, board, calendar, Skills catalog, and project detail for desktop, tablet, and mobile interactions.", "Added a global command palette, unified creation flow, dashboard DSH chat rail and action drawer, and project risk inspector.", "Added month, week, and day calendar views plus Skills filtering and pagination; improved keyboard navigation, focus handling, empty states, and narrow-screen layouts.", "Fixed local-date handling for UTC-midnight API dates, gate-decision attribution, rejection behavior, and English accessibility labels.", "Verified 321 unit/API tests and 192 Chromium E2E tests; npm pack --dry-run and git diff --check passed."] },
      { summary: "Reworked project detail into a full workspace with requirement-to-test coverage, project actions, and quality summaries.", changes: ["Brought project overview, requirement and test case traceability, quality tasks, defects and risks, evidence and delivery, activity, and scheduling into one workspace.", "Added project-level action items and quality summaries, plus an expandable requirement-to-test case matrix with acceptance criteria, validation points, and case steps.", "Improved project navigation and return flows across desktop and narrow screens while keeping project execution and analysis records accessible.", "Verified 264 unit/API tests and 132 Chromium E2E tests; npm pack --dry-run and git diff --check passed."] },
      { summary: "Integrated the QA Skills catalog, image attachments in native DSH conversations, and session recovery, while refining the workbench and expanding automation coverage.", changes: ["Integrated the QA Skills catalog with bilingual descriptions, installed-state detection, and install/uninstall actions.", "Added image attachment selection, preview, validation, and sending to native DSH conversations.", "Added DSH session recovery interactions and improved slash-command search and Markdown message rendering.", "Refined the workbench home, project sidebar, and conversation layout, typography, and visual consistency; expanded browser/API automation coverage and isolated E2E test data.", "Verified 303 unit/API tests and 71 Chromium E2E tests; npm pack --dry-run and git diff --check passed."] },
      { summary: "Added a fullscreen in-app overlay fallback for hosts that block popups, improved host and iframe layout, and added bilingual user guides.", changes: ["When the DeepSeek Harness desktop host blocks a separate popup, open the workbench in a fullscreen overlay on the current page; close it with the button or Escape.", "Adjusted the host panel and workbench iframe to fill the available area.", "Added Chinese and English user guides for installation, onboarding, daily use, and advanced workflows, and clarified the workbench's local, individual-use scope.", "Verified 268 unit/API tests and 41 Chromium E2E tests (E2E used isolated port 8913); npm pack --dry-run, node --check public/app.js, and git diff --check passed."] },
      { summary: "Restored historical DSH conversations in project workspaces and updated Host Smoke support for Harness 0.2.0-rc.2.", changes: ["Restored discovery, preservation, ordering, and rendering of historical DSH conversations so old chats remain visible after rebinding or creating a fresh session.", "Updated built-in version metadata and desktop settings copy, and prevented long project names from being truncated in the desktop calendar agenda.", "Added qa Host Smoke support for DeepSeek Harness dsh-v0.2.0-rc.2 and documented installation and updates through the official macOS client.", "Stopped pinning the Harness CLI version in installation commands so they use the current npm version.", "Verified 265 unit/API tests, 41 Chromium E2E tests, 6 dsh-v0.2.0-rc.2 qa Host Smoke tests, node --check public/app.js, npm pack --dry-run, and git diff --check."] },
      { summary: "Improved workbench readability, accessibility, and Focus Canvas light-theme contrast without changing quality-fact or provider boundaries.", changes: ["Raised functional-copy sizing across navigation, statuses, actions, and detail metadata while preserving technical code and terminal sizing.", "Improved Focus Canvas light-theme contrast and added reusable high-contrast design tokens.", "Refined collaboration-sidebar and calendar-sidebar semantics, and aligned brand, page-heading, and version-label typography with the design-system font stack.", "Verified 256 unit/API tests, 41 Chromium E2E tests, design-quality checks, version consistency checks, git diff --check, and npm pack --dry-run."] },
      { summary: "Added deterministic Quality Insights, audited decisions, and project-scoped native DSH QA tools.", changes: ["Added deterministic Quality Insights over requirements, test runs, evidence, failure analyses, regression sets, and quality-gate facts.", "Added audited Quality Insight resolve and ignore decisions with revision, scope digest, actor, and reason.", "Added project-scoped native DSH QA tools and quality-fact refresh flows, plus accessible Workbench dialogs with cancellation, Escape dismissal, and focus restoration.", "Updated Harness compatibility metadata to 0.1.7-rc.2, fixed session and refresh flows, and verified 256 unit/API tests, 41 Chromium E2E tests, npm pack --dry-run, and local Harness validation."] },
      { summary: "Bundled both qa and quality-control presets with the main dsh-qa bundle.", changes: ["Included the qa and quality-control presets in the main dsh-qa bundle so no separate preset-install command is required."] },
      { summary: "Corrected quality-control installation guidance for Electron and Web profiles.", changes: ["Replaced the rejected Electron desktop-profile command with guidance to install the local bundle through DSH's Plugins page.", "Made both preset installers reject Electron-only desktop profiles before invoking the CLI, pinned compatible Web examples to Harness 0.1.7-rc.1, and exported custom DSH_HOME in Web examples.", "Verified 218 unit/API tests, 39 Chromium E2E tests, bundle dry-runs, shell syntax checks, git diff --check, and npm pack --dry-run."] },
      { summary: "Fixed DSH desktop-client session follow and added persistent appearance controls.", changes: ["Resolved the official DSH desktop client's transport origin for session-follow WebSockets while preserving standalone Web UI compatibility.", "Added Light, Dark, and System Settings appearances, persisted locally, along with qa and optional quality-control preset visibility and profile-aware install-command copying.", "Verified 216 unit/API tests, 38 Chromium E2E tests, and git diff --check."] },
      { summary: "Added controlled Native QA Execution and an Action Desk for evidence-bound execution work.", changes: ["Added Native QA Execution with controlled Host execution profiles, preview and confirmation, start, cancel, retry, timeout, and evidence archiving.", "Added an Action Desk backed by the canonical Action Queue, preserving legacy dashboard reminders while adding bilingual states, stable ordering, and SSE refresh.", "Persisted Host Execution evidence boundaries and lifecycle transitions separately from local TestRun events, preventing evidence-free results from becoming quality conclusions.", "Fixed optional hostAdapters context access in the DSH v0.1.7-rc.1 host and hardened Action Desk revision, duplicate-start, retry, cancellation, and error paths.", "Verified 213 unit/API tests, 37 Chromium E2E tests, npm pack --dry-run, and local dsh-v0.1.7-rc.1 host compatibility acceptance."] },
      { summary: "Fixed quality-control bundle loading in Harness 0.1.7.", changes: ["Supplied the required non-empty section configuration for dsh-plan-mode so the quality-control bundle loads in Harness 0.1.7.", "Verified 162 unit/API tests, 32 Chromium E2E tests, git diff --check, quality-control Web dry-run installation, and npm pack --dry-run."] },
      { summary: "Polished the Quiet Studio workbench, organized test assets, and preserved the page selected during initialization.", changes: ["Polished the workbench as the Quiet Studio visual system, improving information hierarchy and light-surface readability.", "Consolidated test configuration, test guidance, and result entry points under test/, while organizing project documentation and workflow diagrams.", "Preserved the page selected by the user while the application initialization request is in flight.", "Removed obsolete README showcase imagery and verified 162 unit/API tests, 32 Chromium E2E tests, and npm pack --dry-run."] },
      { summary: "Added bilingual settings, installed-version visibility, and a release history inside the QA Workbench.", changes: ["Added a settings dialog with bilingual switching, installed and latest versions, compatible DSH version, GitHub repository, and project website links.", "Added the installed-version indicator beside the brand and paginated newest-first release history with localized summaries and GitHub detail links.", "Improved settings-button contrast on light backgrounds and removed unused theme and workspace-width presets.", "Verified 160 unit/API tests and 25 Chromium E2E tests passed."] },
      { summary: "Migrated the QA profile to Harness 0.1.7 bundles and stabilized embedded Workbench lifecycle handling.", changes: ["Migrated the qa preset to the Harness 0.1.7 declarative profile-bundle model and made quality-control an independent profile bundle.", "Fixed same-origin Workbench popout cleanup and remounted-iframe frame-readiness timing; updated Host Smoke to dsh-v0.1.7-alpha.1.", "Verified 159 unit/API tests, 23 standalone Chromium E2E tests, and 6 real qa-bundle Host Smoke cases. The independent quality-control bundle is statically verified; its separate runtime Host Smoke is outside this release evidence."] },
      { summary: "Moved the QA Workbench onto Harness's native Panel contract.", changes: ["Mounted the workbench through official sidebar.panellist and root-scoped keyed main slots, removing host DOM selectors, MutationObserver, and custom Panel activation.", "Preserved iframe, popout, Panel-close, and postMessage return flows with idempotent cleanup and lifecycle regression coverage.", "Restored project titles after host refresh and closed popouts when their Panel closes or unloads."] },
      { summary: "Hardened DeepSeek Harness compatibility and verified the embedded workbench host path.", changes: ["Locked the current client-request and session/follow WebSocket envelopes, standardized snapshot.records and cursor handling, and routed follow through the Remote mux.", "Added bounded error, close, timeout, and duplicate-frame handling for Session follow so host capability failures remain visible.", "Aligned the dsh-v0.1.6-alpha.1 QA preset workflow, persona prefix, skills/list envelope, and commands/execute submittedAttachments argument.", "Added an explicit opt-in Harness host smoke and verified the embedded Workbench client's refresh and reconnect path."] },
      { summary: "Introduced verifiable evidence bundles and quality-workbench execution flows.", changes: ["Added terminal-run finalization, canonical manifest hashes, per-file SHA-256 digests, evidence types, MIME metadata, capture timestamps, and text/image previews.", "Added tamper detection, invalid-evidence quarantine, interrupted-finalization recovery, gate and open-defect reference protection, quotas, and path hardening.", "Added structured failure analysis, human-confirmed defect promotion, deterministic calculated regression sets, recalculation, and before/after test-run comparison.", "Bound test runs to source digests and Git commits, and completed evidence list, per-run evidence, download, and quality-workbench UI flows.", "Fixed stale or invalid evidence entering gates, restart recovery, referenced-evidence cleanup, MIME handling, traversal and symlink protection, unknown regression cases, and comparison validation."] },
      { summary: "Clearer DSH plugin and standalone installation guidance.", changes: ["Documented npx and source-checkout plugin installation paths.", "Added standalone npm installation, update, and qabench startup guidance."] },
      { summary: "DeepSeek Harness RPC compatibility and a narrower product boundary.", changes: ["Updated RPC endpoints and request envelopes for current DSH APIs.", "Removed retired Remote pairing checks while retaining local workbench and native session support."] },
      { summary: "Introduced the QA control workbench and computed delivery gates.", changes: ["Added traceable quality tasks, controlled runs, evidence bundles, and regression workflows.", "Added PASS, WARN, and BLOCK delivery decisions with controlled exceptions."] },
      { summary: "Refined recommendations and installation-state behaviour in the QA Skill catalog.", changes: ["Improved recommended-skill presentation for installed QA Skills.", "Updated bilingual README image assets."] },
      { summary: "Added safe QA Skill removal from the workbench.", changes: ["Showed installed state in the Skill list and added confirmed uninstall support.", "Added bilingual removal actions, confirmation, and completion feedback."] },
      { summary: "Added the language-aware QA Skill installer and completed QA preset workflow coverage.", changes: ["Added the QA Skill installation page and language categories.", "Completed the Quality Control Room preset and E2E workflow coverage, and fixed dynamic English UI text."] },
      { summary: "Refined desktop workbench interactions, branding, and triage views.", changes: ["Added the QA Workbench logo and improved header branding.", "Polished the Quality Control Room and triage dashboard, extending the card treatment across workspaces."] },
      { summary: "Completed English localization and introduced an automated test suite.", changes: ["Filled missing English UI strings for more complete language switching.", "Added npm test coverage for unit and Playwright end-to-end tests, with GitHub Actions automation."] },
      { summary: "Added persistent Chinese/English UI switching.", changes: ["Added a top-bar language control and local browser persistence.", "Localized navigation, dashboard, kanban, calendar, radar, chat, drawers, and modal titles."] },
      { summary: "Added the Test Mode QA preset and its one-command installer.", changes: ["Created the qa preset from DSH standard with test-quality principles.", "Added an installer and clearer guidance when the preset is missing."] },
      { summary: "Fixed workbench header layout and added return-to-DSH navigation.", changes: ["Prevented title and search overlap and corrected the terminal watermark alignment.", "Added the embedded-only Back to DSH action through postMessage."] },
      { summary: "Introduced the original QA Workbench.", changes: ["Added projects and iterations, a six-column QA kanban, AI tools, gate governance, and four QA themes.", "Added companion QA Skills installation and zero-dependency standalone or DSH-plugin operation."] },
    ]),
  },
  "zh-cn": {
    meta: { title: "dsh-qa · 质量工作台", description: "面向 DeepSeek Harness 的本地优先 QA 工作台，在一个工作区中连接项目计划、受控执行、可追溯证据与交付决策。" },
    hero: {
      title: "dsh-qa · 质量工作台",
      summary: "面向 DeepSeek Harness 的本地优先 QA 工作台。独立运行时管理项目与证据；需要原生 DSH 会话时，启用 Harness 插件。",
      actions: [
        { label: "查看 GitHub", href: "https://github.com/naodeng/dsh-qa", external: true },
        { label: "安装 DSH 插件", href: "#install-plugin" },
        { label: "独立运行", href: "#install-standalone" },
      ],
      latestRelease: DSH_QA_RELEASE_FACTS[0],
    },
    labels: { features: "能力地图", showcase: "QA 工作台一览", flow: "证据驱动的交付流程", install: "安装与运行", ecosystem: "探索 QA 生态", releaseNotes: "版本变更", releaseLink: "查看 GitHub Release", commandLabel: "命令" },
    features: [
      { icon: "account_tree", title: "项目与迭代", description: "在一个工作区中管理项目、迭代、里程碑、看板、日历与本地 QA 材料。" },
      { icon: "smart_toy", title: "AI 协作", description: "在插件模式下，通过 DSH 原生会话整理需求、用例、缺陷、报告和测试知识，不维护第二套模型配置。" },
      { icon: "folder_lock", title: "本地优先证据", description: "将运行中的 QA 数据保存在本机，并保留可追溯的来源快照、计划、执行与证据包。" },
      { icon: "verified_user", title: "质量控制", description: "围绕风险、受控执行、证据、回归与交付门禁开展可追责的人工决策。" },
    ],
    showcase: [
      { image: "/images/projects/dsh-qa/home.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa 测试首页", title: "测试首页", description: "一眼查看在办项目、超期事项、日程与最近 QA 动态。" },
      { image: "/images/projects/dsh-qa/board.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa 项目看板", title: "项目看板", description: "用可视化看板推进 QA 阶段，让风险和负责人始终清晰可见。" },
      { image: "/images/projects/dsh-qa/project-detail.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa 项目详情", title: "项目详情", description: "在同一处维护范围、阶段、本地文件、团队上下文和项目时间线。" },
      { image: "/images/projects/dsh-qa/calendar.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa 工作日历", title: "工作日历", description: "将评审、发布和里程碑安排在与 QA 工作直接关联的日历中。" },
      { image: "/images/projects/dsh-qa/test-mode.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa 测试模式", title: "测试模式", description: "在一个测试界面中使用原生 DSH 会话、项目上下文和已安装能力。" },
      { image: "/images/projects/dsh-qa/skills.webp?v=0.8.0", width: 1472, height: 1000, alt: "dsh-qa QA Skills 目录", title: "QA Skills", description: "直接从工作台浏览、安装和管理面向任务的 QA 能力。" },
    ],
    deliveryFlow: [
      { title: "范围", description: "登记需求、风险、来源快照与验收标准。", status: "NEUTRAL" },
      { title: "计划", description: "评审测试计划与不可变执行配置。", status: "NEUTRAL" },
      { title: "执行", description: "在受控本地环境中运行已批准的计划。", status: "NEUTRAL" },
      { title: "证据", description: "归档已验证证据、分析失败并对比回归。", status: "NEUTRAL" },
      { title: "门禁", description: "PASS 可以进入交付；WARN 与 BLOCK 必须评审。例外不能把 BLOCK 变为 PASS。", status: "PASS" },
    ],
    installModes: [
      { id: "install-plugin", title: "在 DeepSeek Harness 中使用", description: "安装到当前使用的 DSH Web profile；插件变动后需重启 DSH Web UI 才会加载。", commands: ["npx @deepseek-ai/dsh plugin --profile web add dsh-qa"] },
      { id: "install-standalone", title: "安装本地工作台", description: "安装独立工作台以管理本地项目、看板与日历；DSH 原生会话、模型、技能和命令仍需通过插件模式使用。", commands: ["npm install -g dsh-qa"] },
    ],
    ecosystemLinks: [
      { label: "dsh-qa GitHub 仓库", href: "https://github.com/naodeng/dsh-qa", external: true },
      { label: "QA Skills", href: "/zh-cn/qaskills/" },
      { label: "QA Prompts", href: "/zh-cn/prompts/" },
      { label: "模型目录 404 复盘", href: "/zh-cn/blog/ai-testing/dsh-qa-harness-model-catalog-404-pure-chat/" },
    ],
    releases: releases([
      {
        summary: "修复 DeepSeek Harness 0.3.0-rc.1 下工作台首页读取模型目录时的 404 错误。",
        changes: [
          "模型目录请求从已退役的 session/modelCatalog 迁移到 models/catalog，并更新设置页的兼容版本标记。",
          "重组中英文 README，补充兼容性评估和真实宿主验证记录。",
          "321 项单元及 API 测试、192 项 Chromium E2E 测试和 6 项 dsh-v0.3.0-rc.1 真实宿主 QA 冒烟测试全部通过。",
          "npm pack --dry-run 和 git diff --check 均通过。",
        ],
      },
      { summary: "全面改版工作台，适配桌面、平板与移动端，并新增命令面板、统一创建、项目上下文及灵活的日历和 Skills 视图。", changes: ["重新设计工作台首页、看板、日历、Skills 和项目详情，适配桌面、平板与移动端交互。", "新增全局命令面板、统一新建流程、首页 DSH 对话栏与行动抽屉，以及项目风险摘要检查器。", "日历新增月、周、日视图，Skills 目录新增筛选和分页；同时改进键盘操作、焦点管理、空状态和窄屏布局。", "修正 UTC 日期造成的本地截止日偏移、门禁审批归因、驳回行为说明及英文无障碍标签。", "验证通过 321 个单元/API 测试和 192 个 Chromium E2E 测试；npm pack --dry-run 与 git diff --check 通过。"] },
      { summary: "将项目详情改为完整工作区，新增需求到用例追溯、项目待办和质量摘要。", changes: ["在一个工作区中集中呈现项目概况、需求与用例追溯、质量任务、缺陷与风险、证据与交付、动态及排期。", "新增项目级待处理事项和质量摘要，并提供可展开的需求—用例覆盖矩阵，展示验收标准、验证点及用例步骤。", "改进桌面和窄屏下的项目导航与返回体验，并保留项目执行和分析记录的访问入口。", "验证通过 264 个单元/API 测试和 132 个 Chromium E2E 测试；npm pack --dry-run 与 git diff --check 通过。"] },
      { summary: "接入 QA Skills 目录、原生 DSH 对话图片附件与会话恢复，并改进工作台界面和自动化覆盖。", changes: ["接入 QA Skills 仓库目录，展示中英文技能说明、识别安装状态，并支持安装和卸载。", "为 DSH 原生对话增加图片附件选择、预览、校验和发送能力。", "增加 DSH 会话恢复交互，并改进斜杠命令搜索和 Markdown 消息呈现。", "优化工作台首页、项目侧栏和对话区域的布局、字体层级与视觉一致性；扩充浏览器/API 自动化覆盖并隔离 E2E 测试数据。", "验证通过 303 个单元/API 测试和 71 个 Chromium E2E 测试；npm pack --dry-run 与 git diff --check 通过。"] },
      { summary: "新增桌面端弹窗拦截时的全屏内嵌回退，优化宿主面板与工作台布局，并补充中英文使用指南。", changes: ["当 DeepSeek Harness 桌面端拦截独立弹窗时，在当前页面以内嵌全屏浮层打开工作台；可点击关闭按钮或按 Esc 退出。", "调整宿主面板和工作台 iframe 布局，使其填满可用区域。", "新增中英文使用指南，涵盖安装、入门、日常操作和进阶使用，并说明工作台面向本地个人使用。", "验证通过 268 个单元/API 测试和 41 个 Chromium E2E 测试（E2E 使用隔离端口 8913）；npm pack --dry-run、node --check public/app.js 和 git diff --check 通过。"] },
      { summary: "恢复项目工作区中的历史 DSH 对话，并更新 Harness 0.2.0-rc.2 的 Host Smoke 支持。", changes: ["恢复同一项目工作区内历史 DSH 对话的发现、保留、排序和渲染，重新绑定或新建会话后旧对话仍可见。", "更新内置版本元数据与桌面端设置文案，并防止桌面日历议程截断过长项目名称。", "支持 DeepSeek Harness dsh-v0.2.0-rc.2 的 qa Host Smoke，并补充通过官方 macOS 客户端安装与更新的说明。", "安装命令不再锁定 Harness CLI 版本，改为使用当前 npm 版本。", "验证通过 265 个单元/API 测试、41 个 Chromium E2E 测试、6 个 dsh-v0.2.0-rc.2 qa Host Smoke 测试、node --check public/app.js、npm pack --dry-run 和 git diff --check。"] },
      { summary: "提升工作台可读性、可访问性与 Focus Canvas 浅色主题对比度，不改变质量事实或 provider 验收边界。", changes: ["提升导航、状态、操作提示和详情元数据等功能性文字的可读字号，同时保留代码和终端内容的技术字号。", "提升 Focus Canvas 浅色主题文字对比度，并补充可复用的高对比度设计 token。", "优化项目协作侧栏和日历侧栏语义，并统一品牌、页面标题与版本标签的设计系统字体栈。", "验证通过 256 个单元/API 测试、41 个 Chromium E2E 测试、设计质量检查、版本一致性检查、git diff --check 和 npm pack --dry-run。"] },
      { summary: "新增确定性 Quality Insights、审计式决策和项目范围原生 DSH QA 工具。", changes: ["新增基于需求、测试运行、证据、故障分析、回归集和质量门禁事实的确定性 Quality Insights。", "新增可审计的 Quality Insight resolve 与 ignore 决策，保留 revision、scope digest、操作者和理由。", "新增项目范围原生 DSH QA 工具与质量事实刷新链路，并将浏览器原生确认/输入替换为支持取消、Esc 和焦点恢复的工作台弹窗。", "更新 Harness 0.1.7-rc.2 兼容信息、修复会话与刷新链路；验证通过 256 个单元/API 测试、41 个 Chromium E2E 测试、npm pack --dry-run 和本地 Harness 验收。"] },
      { summary: "在 dsh-qa 主 bundle 中同时提供 qa 与 quality-control preset。", changes: ["主 dsh-qa bundle 同时包含 qa 与 quality-control preset，无需再执行单独的 preset 安装命令。"] },
      { summary: "修正 Electron 与 Web profile 的 quality-control 安装指引。", changes: ["不再生成会被拒绝的 Electron desktop profile CLI 命令，改为引导用户在 DSH「插件」页安装本地 bundle。", "两个 preset 安装器会在调用 CLI 前拒绝 Electron 独占 desktop profile；Web 示例固定使用兼容的 Harness 0.1.7-rc.1，并导出自定义 DSH_HOME。", "验证通过 218 个单元/API 测试、39 个 Chromium E2E 测试、bundle dry-run、脚本语法检查、git diff --check 和 npm pack --dry-run。"] },
      { summary: "修复 DSH 桌面客户端会话 follow，并增加持久化外观主题控制。", changes: ["为官方 DSH 桌面客户端的 session-follow WebSocket 解析正确传输地址，同时保留独立 Web UI 兼容。", "设置新增明亮、暗黑和跟随系统主题并持久保存；同时展示 qa 与可选 quality-control preset，支持复制当前 profile 安装命令。", "验证通过 216 个单元/API 测试、38 个 Chromium E2E 测试和 git diff --check。"] },
      { summary: "新增受控的 Native QA Execution 与 Action Desk，让执行工作具备可追溯证据边界。", changes: ["新增 Native QA Execution，为 Host 执行配置、预览确认、启动、取消、重试、超时和证据归档建立受控链路。", "新增由 canonical Action Queue 驱动的 Action Desk，保留首页提醒兼容投影，并支持双语状态、稳定排序和 SSE 刷新。", "持久化 Host Execution 证据边界与生命周期，将其与本地 TestRun 事件分离，阻止无证据的执行结果进入质量结论。", "修复 DSH v0.1.7-rc.1 宿主中可选 hostAdapters 上下文访问，并强化 Action Desk 的 revision、重复启动、重试、取消和错误路径。", "验证通过 213 个单元/API 测试、37 个 Chromium E2E 测试、npm pack --dry-run，以及本地 dsh-v0.1.7-rc.1 宿主兼容验收。"] },
      { summary: "修复 Harness 0.1.7 中 quality-control bundle 的加载。", changes: ["为 dsh-plan-mode 补齐必需的非空 section 配置，使 quality-control bundle 可在 Harness 0.1.7 中加载。", "验证通过 162 个单元/API 测试、32 个 Chromium E2E 测试、git diff --check、quality-control Web dry-run 安装和 npm pack --dry-run。"] },
      { summary: "完成 Quiet Studio 工作台视觉整理、测试资产归类，并保留初始化期间用户已选择的页面。", changes: ["完成 Quiet Studio「安静工作室」视觉整理，优化工作台的信息层级与浅色界面可读性。", "整理项目目录，将测试配置、测试说明和结果入口统一到 test/，并同步项目文档与流程图目录。", "修复应用初始化请求覆盖用户已选择页面的问题。", "移除 README 中过时的展示图片；验证通过 162 个单元/API 测试、32 个 Chromium E2E 测试和 npm pack --dry-run。"] },
      { summary: "新增双语设置、已安装版本展示与工作台内的版本历史。", changes: ["新增设置弹窗，包含双语切换、已安装与最新版本、兼容 DSH 版本、GitHub 仓库和项目官网链接。", "在品牌旁显示已安装版本与更新提示，并新增按最新优先分页的版本历史、随当前语言变化的摘要和 GitHub 详情入口。", "改善浅色背景下设置按钮的对比度，并移除未使用的主题与工作区宽度预设。", "验证通过 160 个单元/API 测试和 25 个 Chromium E2E 测试。"] },
      { summary: "将 QA profile 迁移到 Harness 0.1.7 bundle 模型，并稳定嵌入式 Workbench 生命周期。", changes: ["将 qa preset 迁移至 Harness 0.1.7 声明式 profile bundle 模型，并将 quality-control 改为独立 profile bundle。", "修复同源 Workbench popout 清理和重新挂载 iframe 的 frame readiness 时序，并将 Host Smoke 更新到 dsh-v0.1.7-alpha.1。", "验证通过 159 个单元/API 测试、23 个独立 Chromium E2E 和 6 个真实 qa bundle Host Smoke；独立 quality-control bundle 已静态验证，但其单独运行时 Host Smoke 不属于本次发布证据。"] },
      { summary: "将 QA 工作台迁移至 Harness 原生 Panel 契约。", changes: ["通过官方 sidebar.panellist 与 root 作用域 keyed main slot 挂载工作台，移除宿主 DOM selector、MutationObserver 和自定义 Panel 激活依赖。", "保留 iframe、弹窗、Panel 关闭和 postMessage 返回链路，并增加幂等清理与生命周期回归覆盖。", "宿主刷新后恢复项目标题；Panel 关闭或卸载时同步关闭弹窗。"] },
      { summary: "加固 DeepSeek Harness 兼容性，并完成嵌入式工作台宿主链路验证。", changes: ["固化当前 client-request 与 session/follow WebSocket 封装，统一读取 snapshot.records 与 cursor，并通过 Remote mux 处理 follow。", "补充 Session follow 的错误、关闭、超时与重复 frame 边界处理，避免宿主能力列表失败时静默显示为空。", "对齐 dsh-v0.1.6-alpha.1 的 QA preset workflow、persona prefix、skills/list 请求封装和 commands/execute 的 submittedAttachments 参数。", "新增显式 opt-in 的 Harness host smoke，并验证嵌入式 Workbench client 的刷新与重连路径。"] },
      { summary: "引入可验证的质量证据包与质量工作台执行链路。", changes: ["新增终态运行 finalize、规范 manifest hash、逐文件 SHA-256、证据类型、MIME、捕获时间和文本/图片预览。", "新增篡改检测、无效证据隔离、中断 finalize 恢复、门禁与未关闭缺陷引用保护、配额和路径安全检查。", "新增结构化失败分析、人工确认后的缺陷升级、确定性计算回归集、回归集重算和测试运行前后对比。", "将测试运行绑定到源文件摘要与 Git commit，并补齐证据列表、单次运行证据、下载和质量工作台 UI。", "修复无效或过期证据进入门禁、重启恢复、引用中证据清理、MIME、路径越界、符号链接、未知回归用例和运行对比参数校验问题。"] },
      { summary: "补充 DSH 插件与独立运行的安装说明。", changes: ["说明 npx 与源码工作区的插件安装路径。", "补充独立模式的 npm 安装、更新与 qabench 启动方式。"] },
      { summary: "适配 DeepSeek Harness RPC，并收敛产品边界。", changes: ["更新当前 DSH API 的 RPC 端点与请求封装。", "移除废弃的 Remote 配对检查，保留本地工作台与原生会话支持。"] },
      { summary: "引入研发质量控制工作台与计算型交付门禁。", changes: ["新增可追溯的质量任务、受控运行、证据包与回归工作流。", "新增 PASS、WARN、BLOCK 交付决策与受控例外。"] },
      { summary: "优化 QA Skill 目录的推荐与安装状态展示。", changes: ["改进已安装 QA Skill 的推荐展示。", "更新中英文 README 图片资源。"] },
      { summary: "增加工作台内的安全 QA Skill 卸载能力。", changes: ["Skill 列表展示安装状态，并支持确认后卸载。", "补充中英文卸载操作、确认与完成反馈。"] },
      { summary: "增加按语言分类的 QA Skill 安装页，并完善 QA preset 流程覆盖。", changes: ["新增 QA Skill 安装页和语言分类。", "完善质量控制室 preset 与端到端流程覆盖，并修复动态 UI 的英文本地化。"] },
      { summary: "优化桌面工作台交互、品牌与 triage 视图。", changes: ["新增 QA Workbench Logo，并改进顶部品牌标识。", "细化质量控制室与 triage 看板，并将卡片视觉延展到各工作区。"] },
      { summary: "完善英文界面本地化，并引入自动化测试体系。", changes: ["补齐遗漏英文文案，提升语言切换完整性。", "新增 npm test 的单元与 Playwright 端到端测试，并由 GitHub Actions 自动运行。"] },
      { summary: "新增可持久化的中英文界面切换。", changes: ["增加顶栏语言控制与本地浏览器持久化。", "覆盖导航、首页、看板、日历、雷达、对话、抽屉和模态框标题。"] },
      { summary: "新增测试模式 QA preset 及一键安装器。", changes: ["基于 DSH standard 创建 qa preset，并内置测试质量原则。", "新增安装脚本，以及 preset 缺失时的明确引导。"] },
      { summary: "修复工作台顶部布局，并增加返回 DSH 的导航。", changes: ["修复标题与搜索框重叠及终端水印对齐问题。", "通过 postMessage 增加仅嵌入模式显示的返回 DSH 操作。"] },
      { summary: "发布最初版本的 QA 工作台。", changes: ["新增项目与迭代、六列 QA 看板、AI 工具、门禁治理和四套 QA 主题。", "新增配套 QA Skills 安装，并支持零依赖独立运行或作为 DSH 插件安装。"] },
    ]),
  },
};
