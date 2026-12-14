export const QA_SKILL_TASK_PATHS = [
  {
    taskKey: "requirements",
    skillSlug: "requirements-analysis",
    nextSkillSlug: "test-strategy",
    stageKey: "requirements-strategy",
    output: {
      "zh-cn": "需求范围与业务规则摘要，列出待澄清项、风险和建议的测试范围。",
      en: "A requirement brief with scope, business rules, open questions, risks, and suggested test coverage.",
    },
  },
  {
    taskKey: "test-cases",
    skillSlug: "test-case-writing",
    nextSkillSlug: "test-case-reviewer",
    stageKey: "case-design-review",
    output: {
      "zh-cn":
        "一套带优先级的结构化用例，包含前置条件、测试数据、步骤、预期结果和覆盖缺口说明。",
      en: "A prioritized test suite with preconditions, test data, steps, expected results, and any coverage gaps.",
    },
  },
  {
    taskKey: "bugs",
    skillSlug: "bug-reporting",
    nextSkillSlug: "test-reporting",
    stageKey: "defect-reporting",
    output: {
      "zh-cn":
        "可诊断的缺陷报告，列明环境、复现步骤、预期与实际结果、影响范围和证据。",
      en: "A diagnosable bug report with environment, reproduction steps, expected and actual behavior, impact, and evidence.",
    },
  },
] as const;

// 首页快捷任务按推荐顺序展示。别名同时用于中英文目录。
export const DIRECTORY_TASKS = [
  [
    "test-case-writing",
    "写用例",
    "Write test cases",
    "测试场景和业务规则 → 带优先级的用例",
    "Scenarios and rules → prioritized cases",
    "生成用例",
    "写测试用例",
    "编写测试用例",
    "生成测试用例",
    "根据需求生成测试用例",
    "写 case",
    "写测试 case",
    "test case",
    "generate test cases",
  ],
  [
    "requirements-analysis",
    "分析需求",
    "Analyze requirements",
    "PRD 或用户故事 → 业务规则与风险清单",
    "PRD or user story → rules and risks",
    "分析 PRD",
    "需求评审",
    "用户故事",
    "PRD",
  ],
  [
    "api-testing",
    "接口测试",
    "Test an API",
    "接口文档 → API 用例与风险分析",
    "API specification → test cases and risks",
    "接口校验",
    "测接口",
    "HTTP 测试",
    "API",
  ],
  [
    "bug-reporting",
    "提 Bug",
    "Report a bug",
    "问题现象与日志 → 可复现的缺陷报告",
    "Observations and logs → reproducible bug report",
    "写 bug",
    "提交 bug",
    "提交缺陷",
    "缺陷报告",
    "bug report",
  ],
  [
    "automation-testing",
    "自动化测试",
    "Automate tests",
    "测试范围 → 自动化测试方案",
    "Scope → automation plan",
    "自动化脚本",
    "UI 自动化",
    "E2E",
  ],
  [
    "test-case-reviewer",
    "评审用例",
    "Review test cases",
    "已有用例 → 覆盖缺口与修改建议",
    "Existing cases → gaps and recommendations",
    "用例评审",
    "评审测试用例",
    "检查用例",
  ],
  [
    "test-reporting",
    "写测试报告",
    "Write a test report",
    "执行结果 → 测试报告",
    "Execution results → test report",
    "生成报告",
    "输出测试报告",
  ],
  [
    "performance-testing",
    "性能测试",
    "Plan load tests",
    "性能目标 → 性能测试方案",
    "Performance goals → test plan",
    "压测",
    "压力测试",
    "负载测试",
  ],
  [
    "test-strategy",
    "制定测试策略",
    "Plan test strategy",
    "项目范围和风险 → 测试策略",
    "Scope and risks → test strategy",
    "测试思路",
    "测试策略设计",
  ],
].map(([slug, zh, en, summaryZh, summaryEn, ...aliases]) => ({
  slug,
  label: { "zh-cn": zh, en },
  summary: { "zh-cn": summaryZh, en: summaryEn },
  aliases: [zh, en, ...aliases],
}));

// 专项技能只参与搜索，不占用首页快捷任务的位置。
export const SPECIALIST_SUMMARIES: Record<
  string,
  { "zh-cn": string; en: string }
> = {
  "api-test-postman": {
    "zh-cn": "接口清单与环境 → Postman 集合、脚本和 Newman 回归方案",
    en: "Endpoints and environments → Postman collections, scripts and a Newman regression plan",
  },
  "api-test-bruno": {
    "zh-cn": "接口定义 → 用于回归测试的 Bruno 集合",
    en: "API definitions → Bruno collections for regression testing",
  },
  "api-test-pytest": {
    "zh-cn": "接口定义 → Python 与 Pytest 接口自动化用例",
    en: "API definitions → automated Python tests with Pytest",
  },
  "api-test-restassure": {
    "zh-cn": "接口定义 → Rest Assured Java 测试类",
    en: "API definitions → Java test classes with Rest Assured",
  },
  "api-test-supertest": {
    "zh-cn": "接口定义 → Supertest 接口回归脚本",
    en: "API definitions → executable Supertest scripts",
  },
  "performance-test-k6": {
    "zh-cn": "负载目标 → k6 压力、突增或耐久测试脚本",
    en: "Load targets → k6 scripts for stress, spike or soak tests",
  },
  "performance-test-jmeter": {
    "zh-cn": "压测指标 → JMeter 线程组、断言和 HTML 报告方案",
    en: "Load targets → JMeter thread groups, assertions and an HTML report plan",
  },
  "performance-test-gatling": {
    "zh-cn": "性能目标 → Gatling 模拟场景与运行入口",
    en: "Performance goals → Gatling simulations and run commands",
  },
  "ui-test-playwright": {
    "zh-cn": "页面流程 → Playwright 用例、Fixtures、Trace 和 CI 报告配置",
    en: "User flows → Playwright fixtures, traces and CI reporting",
  },
  "ui-test-cypress": {
    "zh-cn": "页面与组件 → Cypress 端到端用例、组件测试和网络模拟",
    en: "Pages and components → Cypress E2E tests, component tests and network stubs",
  },
  "ui-test-selenium": {
    "zh-cn": "浏览器流程 → Selenium WebDriver 定位、等待和 Grid 执行方案",
    en: "Browser flows → Selenium WebDriver locators, waits and Grid execution",
  },
  "ui-test-puppeteer": {
    "zh-cn": "Chromium 页面 → Puppeteer 截图、PDF 与网络拦截方案",
    en: "Chromium pages → Puppeteer screenshots, PDFs and network interception",
  },
  "ui-test-testcafe": {
    "zh-cn": "角色与浏览器范围 → TestCafe 选择器、用例和执行矩阵",
    en: "Roles and browser scope → TestCafe selectors, fixtures and a browser matrix",
  },
  "ui-test-webdriverio": {
    "zh-cn": "目标环境 → WebdriverIO 运行配置、页面对象和报告方案",
    en: "Target environments → WebdriverIO capabilities, page objects and reporting",
  },
  "requirements-analysis-plus": {
    "zh-cn": "Word、Excel、HTML、JSON 或 Markdown 需求文档 → 结构化需求分析",
    en: "Word, Excel, HTML, JSON or Markdown documents → structured requirements analysis",
  },
  "testcase-writer-plus": {
    "zh-cn": "需求文档与已有分析结果 → 基于分析材料编写用例",
    en: "Requirements and prior analysis → test cases grounded in both sources",
  },
  "test-case-reviewer-plus": {
    "zh-cn": "需求、策略和用例文档 → 跨文档的用例评审发现",
    en: "Requirements, strategy and cases → cross-document review findings",
  },
  "test-strategy-plus": {
    "zh-cn": "需求分析、技术方案与计划 → 结构化测试策略",
    en: "Requirements analysis, technical design and plans → structured test strategy",
  },
  "requirement-to-test": {
    "zh-cn": "从需求分析到测试设计，按风险组织场景并追踪需求覆盖。",
    en: "Turn requirements into risk-based scenarios with traceable coverage.",
  },
};

// 作为正文关键词参与匹配，让主任务始终排在仅关联的专项技能前面。
export const SPECIALIST_TERMS: Record<string, string> = {
  "requirements-analysis-plus": "需求评审 分析需求 PRD",
  "testcase-writer-plus":
    "写用例 写测试用例 编写测试用例 生成测试用例 write test cases",
  "test-case-reviewer-plus": "评审用例 用例评审 评审测试用例 review test cases",
  "test-strategy-plus": "制定测试策略 测试思路",
  "requirement-to-test": "根据需求生成测试用例 需求转用例",
};

for (const slug of Object.keys(SPECIALIST_SUMMARIES)) {
  if (slug.startsWith("api-test-"))
    SPECIALIST_TERMS[slug] = "接口测试 接口自动化 API testing";
  if (slug.startsWith("performance-test-"))
    SPECIALIST_TERMS[slug] = "压测 压力测试 负载测试 load testing";
  if (slug.startsWith("ui-test-"))
    SPECIALIST_TERMS[slug] =
      "UI 测试 UI 自动化 端到端测试 E2E browser automation";
}

// 目录显示可读名称，原始 slug 保留在搜索索引、详情地址和安装命令中。
const ENGLISH_LABELS: Record<string, string> = {
  "api-test-bruno": "Bruno API Testing",
  "api-test-pytest": "Pytest API Testing",
  "api-test-restassure": "Rest Assured API Testing",
  "api-test-supertest": "Supertest API Testing",
  "performance-test-gatling": "Gatling Performance Testing",
  "performance-test-k6": "k6 Performance Testing",
  "requirements-analysis-plus": "Requirements Analysis Plus",
  "test-case-reviewer-plus": "Test Case Review Plus",
  "test-strategy-plus": "Test Strategy Plus",
  "testcase-writer-plus": "Test Case Writing Plus",
};

export function directoryTitle(skill: {
  lang: string;
  slug: string;
  title: string;
}) {
  if (skill.lang !== "en") return skill.title;
  return ENGLISH_LABELS[skill.slug] ?? skill.title.replace(/ \(EN\)$/, "");
}
