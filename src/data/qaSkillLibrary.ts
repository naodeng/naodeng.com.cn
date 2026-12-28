import type { Lang } from "@/i18n";
import type { QASkill } from "@/utils/qaskills";

export const QA_SKILL_TOOLS = ["codex", "cursor", "claudecode", "kiro", "opencode", "trae"] as const;
export const QA_SKILL_STARTER_PATHS = ["search", "discover", "lifecycle"] as const;
export const RECOMMENDED_QA_SKILL_SLUGS = [
  "discover-testing",
  "requirements-analysis",
  "test-case-writing",
  "test-strategy",
  "bug-reporting",
  "daily-testing-workflow",
] as const;

type RecommendedSlug = (typeof RECOMMENDED_QA_SKILL_SLUGS)[number];

const INTRO_FALLBACKS: Record<Lang, Partial<Record<RecommendedSlug, string>>> = {
  "zh-cn": {
    "discover-testing": "输入当前测试任务和项目背景，选择最匹配的主 Skill，并给出下一步执行方式。",
    "requirements-analysis": "输入需求文档或用户故事，输出信息缺口、业务规则、风险和测试范围。",
    "test-case-writing": "输入测试场景和业务约束，输出带优先级的结构化测试用例。",
    "test-strategy": "输入项目目标、范围和风险，输出可执行的测试策略与质量保障重点。",
    "bug-reporting": "输入问题现象、日志和复现信息，输出清晰、可诊断的缺陷报告。",
    "daily-testing-workflow": "输入当天范围、进度和风险，输出可执行的日常测试节奏与交付清单。",
  },
  en: {
    "discover-testing": "Provide the testing task and project context to select the best primary Skill and the next execution step.",
    "requirements-analysis": "Provide requirements or a user story to produce gaps, rules, risks, and test scope.",
    "test-case-writing": "Provide test scenarios and constraints to produce prioritized, structured test cases.",
    "test-strategy": "Provide project goals, scope, and risks to produce an actionable test strategy and quality priorities.",
    "bug-reporting": "Provide symptoms, logs, and reproduction details to produce a clear, diagnosable defect report.",
    "daily-testing-workflow": "Provide today's scope, progress, and risks to produce an actionable daily QA flow and delivery checklist.",
  },
};

const QA_SKILL_PAGE_DESCRIPTION_OVERRIDES: Record<Lang, Record<string, string>> = {
  "zh-cn": {
    "requirements-analysis": "需求分析 QA Skill 从 PRD 或用户故事中提取业务规则、边界条件和依赖，列出待澄清问题、测试风险与建议覆盖范围。查看安装命令和需求分析示例。",
    "test-case-writing": "测试用例编写 QA Skill 根据需求、测试场景和业务规则设计用例，列出优先级、前置条件、测试数据、操作步骤和预期结果，标记仍需补充的覆盖范围。",
    "test-strategy": "测试策略 QA Skill 根据项目范围、质量目标和风险确定测试重点，梳理测试类型、资源约束与验收条件。查看如何安装 Skill、准备项目背景并制定测试策略。",
    "test-reporting": "测试报告 QA Skill 根据执行记录、测试范围和缺陷清单整理测试结果，说明覆盖缺口、遗留风险与后续建议。查看如何安装并调用该技能生成测试报告。",
    "automation-testing": "自动化测试 QA Skill 帮助评估哪些场景值得自动化，结合测试范围、技术栈和运行环境制定自动化方案。查看安装方式、调用示例和需要准备的项目信息。",
    "bug-reporting": "缺陷上报 QA Skill 将问题现象、环境信息、复现步骤和日志整理成缺陷报告，区分预期结果与实际结果，列出影响范围和排查证据。查看安装方式与调用示例。",
    "performance-testing": "性能测试 QA Skill 将响应时间、吞吐量和并发目标转为负载、压力、突增或耐久测试方案，明确关键交易、监控指标与判定条件。查看安装方法和调用示例。",
    "accessibility-testing": "可访问性测试 QA Skill 围绕关键用户流程设计键盘导航、焦点顺序、屏幕阅读器和颜色对比度检查，明确需要人工验证的场景。查看安装与使用方法。",
    "manual-testing": "手动/探索性测试 QA Skill 根据业务场景和质量风险安排人工验证，整理测试数据、操作步骤、预期结果与证据要求。查看如何安装技能并准备手工测试任务。",
    "mobile-testing": "移动端测试 QA Skill 根据应用场景、设备和系统版本设计测试范围，覆盖兼容性、网络变化与应用中断恢复。查看安装命令、输入要求和移动端测试使用方法。",
    "security-testing": "安全测试 QA Skill 根据应用范围、权限边界和风险设计安全检查，整理授权范围内需要验证的场景、预期行为与证据。查看技能安装命令和使用方法。",
    "skill-change-verification": "Skill 变更验证 QA Skill 根据修改范围选择必要的检查，区分已经验证、未运行与受阻的项目，并说明现有证据能支持哪些结论。查看安装与调用方式。",
    "skill-prose-trim": "过程性文案清理 QA Skill 用于检查技能说明中依赖历史版本、审查过程或未提交设计的表述，保留可独立理解的操作要求。查看安装与调用方法。",
    "visual-regression-testing": "视觉回归测试 QA Skill 根据页面范围、基线截图、视口、浏览器、字体和测试数据整理截图对比候选，标明阈值依据、证据缺口与人工复核边界；它不代替实际截图执行。",
    "functional-testing": "功能测试 QA Skill 根据业务流程、用户界面、数据和集成需求设计可执行的测试计划或用例，按风险确定覆盖优先级，并明确事实、假设和待补充信息。",
    "test-case-reviewer": "测试用例评审 QA Skill 检查覆盖、清晰度、可执行性和可维护性，识别遗漏场景、重复测试与证据缺口，并按影响优先级给出可跟进的修改建议。评审结论关联需求和可观察结果。",
    "api-testing": "API 测试 QA Skill 面向 REST、GraphQL、SOAP、gRPC 和 WebSocket 等接口设计测试方案，检查契约、鉴权、错误响应、数据边界与依赖风险，并标出证据缺口。",
    "acceptance-criteria-review": "验收标准评审 QA Skill 将需求和用户故事转成可观察、可验证的验收条件，检查歧义、遗漏、异常路径与证据不足，并输出待澄清事项和优先改进建议。",
  },
  en: {
    "requirements-analysis": "Use the Requirements Analysis QA Skill to turn a PRD or user story into business rules, open questions, test points, risks and a suggested test scope.",
    "test-case-writing": "Use the Test Case Writing QA Skill to turn scenarios and business rules into prioritized test cases with preconditions, steps, test data and expected results.",
    "test-strategy": "Use the Test Strategy QA Skill to prioritize coverage, select test types and define acceptance criteria based on project goals, constraints and risks.",
    "test-reporting": "Use the Test Reporting QA Skill to summarize test runs, coverage gaps, open defects and remaining risks in a report with clear follow-up actions.",
    "automation-testing": "Use the Automation Testing QA Skill to select scenarios for automation and plan a test suite around your application, tech stack and execution environment.",
    "bug-reporting": "Use the Bug Reporting QA Skill to turn symptoms and logs into a bug report with reproduction steps, expected and actual results, impact and evidence.",
    "performance-testing": "Use the Performance Testing QA Skill to plan load, stress, spike and endurance tests with workload assumptions, monitoring metrics and pass criteria.",
    "accessibility-testing": "Use the Accessibility Testing QA Skill to plan checks for keyboard navigation, focus order, screen readers and contrast, including steps for manual verification.",
    "manual-testing": "Use the Manual/Exploratory Testing QA Skill to plan hands-on checks with test data, steps, expected results and evidence based on product risks and user scenarios.",
    "mobile-testing": "Use the Mobile Testing QA Skill to plan coverage across devices and OS versions, including network changes, interruptions and compatibility checks.",
    "security-testing": "Use the Security Testing QA Skill to plan authorized checks for application risks and access boundaries, with expected behavior and evidence requirements.",
    "skill-change-verification": "Use the Skill Change Verification QA Skill to choose checks for a change, distinguish verified behavior from untested claims and document evidence gaps.",
    "skill-prose-trim": "Use the Process Prose Trimming QA Skill to remove obsolete review notes and version references while preserving instructions that make sense on their own.",
    "visual-regression-testing": "The visual regression testing QA Skill defines evidence-bounded screenshot comparison candidates from page scope, baselines, viewports, browsers, fonts, and test data; it records threshold sources and gaps without claiming tests were run.",
    "functional-testing": "The functional testing QA Skill turns business flows, UI, data, and integration needs into executable test plans or cases, prioritizes coverage by risk, and separates confirmed facts from assumptions and missing context.",
    "test-case-reviewer": "The test case review QA Skill checks coverage, clarity, executability, and maintainability, identifies missing scenarios, duplicate tests, and evidence gaps, then prioritizes actionable revisions by impact.",
    "api-testing": "The API testing QA Skill plans checks for REST, GraphQL, SOAP, gRPC, and WebSocket interfaces, covering contracts, authentication, error responses, data boundaries, dependencies, and evidence gaps.",
    "acceptance-criteria-review": "The acceptance criteria review QA Skill turns requirements and user stories into observable, verifiable criteria, checks ambiguity, omissions, exception paths, and evidence, and lists open questions and prioritized improvements.",
  },
};

export function getQASkillPageDescription(slug: string, lang: Lang): string | undefined {
  return QA_SKILL_PAGE_DESCRIPTION_OVERRIDES[lang][slug];
}

export function getQASkillCardIntro(
  skill: Pick<QASkill, "slug" | "intro"> & { chineseName?: string | null; title?: string | null },
  lang: Lang,
): string {
  const generic = /(?:真实项目里处理|real project.*related task)/i.test(skill.intro);
  if (!generic) return skill.intro;
  const boundedFallback = INTRO_FALLBACKS[lang][skill.slug as RecommendedSlug];
  if (boundedFallback) return boundedFallback;
  const displayName = lang === "zh-cn" ? skill.chineseName || skill.title || skill.slug : skill.title || skill.slug;
  return lang === "zh-cn"
    ? `围绕「${displayName}」处理当前质量任务。`
    : `Use ${displayName} for the current quality task.`;
}

export type QASkillCardSummary = {
  whenToUse: string;
  input: string;
  output: string;
  humanReview: string;
};

type SummaryFallback = Partial<QASkillCardSummary>;

/**
 * 结构化章节提取不出有效内容时，按 slug 维护的双语兜底。
 * 工具类 skill 只有「何时使用」与「常见误区」，缺少执行流程与交付自检，
 * 其输入/输出线索统一在此显式维护，保证目录摘要完整覆盖。
 */
const UI_TOOL_NAMES = {
  "ui-test-cypress": "Cypress",
  "ui-test-playwright": "Playwright",
  "ui-test-puppeteer": "Puppeteer",
  "ui-test-selenium": "Selenium",
  "ui-test-testcafe": "TestCafe",
  "ui-test-webdriverio": "WebdriverIO",
} as const;

function buildToolSummaryFallbacks(lang: Lang): Record<string, SummaryFallback> {
  const zh = lang === "zh-cn";
  const entries: Record<string, SummaryFallback> = {
    "api-test-postman": {
      input: zh ? "接口清单、Postman 环境与测试范围。" : "API endpoints, Postman environment, and test scope.",
      output: zh
        ? "Postman collections、环境配置与回归脚本方案。"
        : "Postman collections, environment setup, and regression script plan.",
    },
    "performance-test-jmeter": {
      input: zh ? "压测目标、性能指标与测试范围。" : "Load targets, performance metrics, and test scope.",
      output: zh
        ? "JMeter 测试计划、线程模型与结果分析要点。"
        : "JMeter test plan, thread model, and result analysis points.",
    },
  };
  for (const [slug, tool] of Object.entries(UI_TOOL_NAMES)) {
    entries[slug] = {
      input: zh ? "被测页面、目标浏览器与测试范围。" : "Pages under test, target browsers, and test scope.",
      output: zh
        ? `${tool} 用例结构、定位策略与执行配置方案。`
        : `${tool} case structure, locator strategy, and run configuration plan.`,
    };
  }
  return entries;
}

const SUMMARY_FALLBACKS: Record<Lang, Partial<Record<string, SummaryFallback>>> = {
  "zh-cn": buildToolSummaryFallbacks("zh-cn"),
  en: buildToolSummaryFallbacks("en"),
};

const GENERIC_SUMMARY_FALLBACKS: Record<Lang, QASkillCardSummary> = {
  "zh-cn": {
    whenToUse: "需要按该 Skill 的方法处理当前质量任务时使用。",
    input: "当前任务范围、已有上下文、约束条件与可用证据。",
    output: "可执行的结果，并明确事实、假设、风险和下一步。",
    humanReview: "人工确认范围、证据边界和关键结论后再采用。",
  },
  en: {
    whenToUse: "Use this Skill when its method fits the current quality task.",
    input: "The current scope, available context, constraints, and evidence.",
    output: "An actionable result that distinguishes facts, assumptions, risks, and next steps.",
    humanReview: "Confirm scope, evidence boundaries, and key conclusions before adoption.",
  },
};

/** 通用句检测：像“处理相关任务”这种没有信息量的句子不能作为卡片摘要。 */
const GENERIC_WHEN: Record<Lang, RegExp> = {
  "zh-cn": /处理.*相关任务|相关任务/,
  en: /real project context|related tasks?|related work/i,
};

/** 工作流里更像“输入/准备”的线索词。 */
const INPUT_HINTS: Record<Lang, RegExp> = {
  "zh-cn": /补充|输入|上下文|范围|请求|需求|环境|信息不全|提供|阅读|读|先/,
  en: /provide|input|context|scope|request|requirement|environment|details|incomplete|gather|collect|read/i,
};

/** 自检列表里描述交付物/覆盖内容的线索词。 */
const OUTPUT_HINTS: Record<Lang, RegExp> = {
  "zh-cn": /最低覆盖|输出|交付|产物|报告|用例|清单|评审|总结|结构/,
  en: /coverage|output|deliver|artifact|report|cases?|checklist|review|summary|structure/i,
};

/** 引用主提示词的自检句不能当作输出描述。 */
const SELF_REF: Record<Lang, RegExp> = {
  "zh-cn": /主提示词/,
  en: /main prompt/i,
};

function bulletList(sectionBody: string): string[] {
  return sectionBody
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^([-*+]|\d+\.)\s+/.test(line))
    .map((line) =>
      line
        .replace(/^([-*+]|\d+\.)\s+/, "")
        .replace(/^\[[ xX]\]\s*/, "")
        .trim()
    )
    .filter(Boolean);
}

function pickWhenToUse(skill: Pick<QASkill, "sections">, lang: Lang): string {
  const bullets = bulletList(skill.sections.whenToUse);
  return bullets.find((b) => !GENERIC_WHEN[lang].test(b)) ?? "";
}

function pickInput(skill: Pick<QASkill, "sections">, lang: Lang): string {
  const bullets = bulletList(skill.sections.workflow);
  return bullets.find((b) => INPUT_HINTS[lang].test(b)) ?? bullets[0] ?? "";
}

function pickOutput(skill: Pick<QASkill, "sections">, lang: Lang): string {
  const bullets = bulletList(skill.sections.checklist);
  return (
    bullets.find((b) => OUTPUT_HINTS[lang].test(b) && !SELF_REF[lang].test(b)) ??
    bullets.find((b) => !SELF_REF[lang].test(b)) ??
    ""
  );
}

function pickHumanReview(skill: Pick<QASkill, "sections">): string {
  return (
    bulletList(skill.sections.coreConstraints)[0] ??
    bulletList(skill.sections.pitfalls)[0] ??
    ""
  );
}

/**
 * 目录卡的完整摘要：适用场景、输入、输出、人工复核，
 * 只从结构化章节（whenToUse / workflow / checklist / coreConstraints / pitfalls）提取，
 * 不解析自由文案 intro；提取不到时用 SUMMARY_FALLBACKS 兜底。
 */
export function getQASkillCardSummary(
  skill: Pick<QASkill, "slug" | "sections">,
  lang: Lang,
): QASkillCardSummary {
  const fallback = SUMMARY_FALLBACKS[lang][skill.slug] ?? {};
  const generic = GENERIC_SUMMARY_FALLBACKS[lang];
  return {
    whenToUse: pickWhenToUse(skill, lang) || fallback.whenToUse || generic.whenToUse,
    input: pickInput(skill, lang) || fallback.input || generic.input,
    output: pickOutput(skill, lang) || fallback.output || generic.output,
    humanReview: pickHumanReview(skill) || fallback.humanReview || generic.humanReview,
  };
}
