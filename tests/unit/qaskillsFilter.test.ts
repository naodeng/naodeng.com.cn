import {
  directoryTitle,
  DIRECTORY_TASKS,
  SPECIALIST_SUMMARIES,
  SPECIALIST_TERMS,
} from "@/data/qaSkillTaskPaths";
import { describe, it, expect } from "vitest";
import {
  indexSkill,
  skillRanker,
  filterQASkills,
  isQASkillSearchActive,
  shouldShowEvalsFilter,
  type QASkillFilterInput,
} from "@/utils/qaskillsFilter";

const skills: QASkillFilterInput[] = [
  {
    slug: "api-testing",
    title: "API Testing",
    chineseName: "API 测试",
    category: "type",
    intro: "Design API test plans",
    hasEvals: true,
  },
  {
    slug: "daily-testing-workflow",
    title: "Daily Testing Workflow",
    chineseName: "日常测试工作流程",
    category: "workflow",
    intro: "Daily smoke and follow-up",
    hasEvals: false,
  },
  {
    slug: "test-strategy-plus",
    title: "test-strategy-plus",
    chineseName: "测试策略增强版",
    category: "plus",
    intro: "Deeper strategy skill",
    hasEvals: true,
  },
];

describe("filterQASkills", () => {
  it("returns all when query empty and filter all", () => {
    expect(
      filterQASkills(skills, { query: "", category: "all", evalsOnly: false }),
    ).toHaveLength(3);
  });

  it("filters by category", () => {
    expect(
      filterQASkills(skills, {
        query: "",
        category: "workflow",
        evalsOnly: false,
      }).map((s) => s.slug),
    ).toEqual(["daily-testing-workflow"]);
  });

  it("filters evals only", () => {
    expect(
      filterQASkills(skills, {
        query: "",
        category: "all",
        evalsOnly: true,
      }).map((s) => s.slug),
    ).toEqual(["api-testing", "test-strategy-plus"]);
  });

  it("matches query against title, chineseName, slug, intro (case-insensitive)", () => {
    expect(
      filterQASkills(skills, {
        query: "api 测",
        category: "all",
        evalsOnly: false,
      }).map((s) => s.slug),
    ).toEqual(["api-testing"]);
    expect(
      filterQASkills(skills, {
        query: "SMOKE",
        category: "all",
        evalsOnly: false,
      }).map((s) => s.slug),
    ).toEqual(["daily-testing-workflow"]);
  });
});

describe("isQASkillSearchActive", () => {
  it("returns false for the default state", () => {
    expect(
      isQASkillSearchActive({ query: "", category: "all", evalsOnly: false }),
    ).toBe(false);
  });

  it("treats whitespace-only query as empty", () => {
    expect(
      isQASkillSearchActive({
        query: "   ",
        category: "all",
        evalsOnly: false,
      }),
    ).toBe(false);
  });

  it("returns true for a text query", () => {
    expect(
      isQASkillSearchActive({
        query: "api",
        category: "all",
        evalsOnly: false,
      }),
    ).toBe(true);
  });

  it("returns true for a category filter", () => {
    expect(
      isQASkillSearchActive({ query: "", category: "type", evalsOnly: false }),
    ).toBe(true);
  });

  it("returns true for the evals filter", () => {
    expect(
      isQASkillSearchActive({ query: "", category: "all", evalsOnly: true }),
    ).toBe(true);
  });

  it("returns true for any combination of filters", () => {
    expect(
      isQASkillSearchActive({
        query: "api",
        category: "workflow",
        evalsOnly: true,
      }),
    ).toBe(true);
  });
});

describe("shouldShowEvalsFilter", () => {
  it("returns true when skills mix evals and no-evals", () => {
    expect(shouldShowEvalsFilter(skills)).toBe(true);
  });

  it("returns false when all skills have evals", () => {
    const allWithEvals = skills.map((s) => ({ ...s, hasEvals: true }));
    expect(shouldShowEvalsFilter(allWithEvals)).toBe(false);
  });

  it("returns false when no skill has evals", () => {
    const noneWithEvals = skills.map((s) => ({ ...s, hasEvals: false }));
    expect(shouldShowEvalsFilter(noneWithEvals)).toBe(false);
  });

  it("returns false for an empty list", () => {
    expect(shouldShowEvalsFilter([])).toBe(false);
  });
});

describe("directory ranking", () => {
  const entry = indexSkill(
    ["测试用例编写", "Test Case Writing", "test-case-writing"],
    DIRECTORY_TASKS[0].aliases,
    "Prioritized examples",
  );
  it.each([
    [" ", 0],
    ["TEST_case-writing", 5],
    ["测试用例编写", 5],
    ["写用例", 4],
    ["write test cases", 4],
    ["编写测试用例", 4],
    ["case writing", 3],
    ["根据需求", 2],
    ["examples", 1],
    ["examples case", 1],
    ["examples missing", -1],
  ] as const)("ranks %s", (query, score) =>
    expect(skillRanker(query)(entry)).toBe(score),
  );
  it("matches every shortcut in both languages", () => {
    for (const { slug, label, aliases } of DIRECTORY_TASKS) {
      for (const name of Object.values(label))
        expect(
          skillRanker(name)(indexSkill([slug], aliases, "")),
        ).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("specialist skill lookup", () => {
  it.each([
    ["Postman 接口测试", "api-test-postman"],
    ["接口测试Postman", "api-test-postman"],
    ["Newman", "api-test-postman"],
    ["k6 压测", "performance-test-k6"],
    ["JMeter压力测试", "performance-test-jmeter"],
    ["Gatling 负载测试", "performance-test-gatling"],
    ["Cypress端到端测试", "ui-test-cypress"],
    ["Playwright trace", "ui-test-playwright"],
    ["Excel 需求分析", "requirements-analysis-plus"],
  ])("matches %s", (query, slug) => {
    const summary = SPECIALIST_SUMMARIES[slug];
    const index = indexSkill(
      [slug],
      [],
      [summary.en, summary["zh-cn"], SPECIALIST_TERMS[slug]].join(" "),
    );
    expect(skillRanker(query)(index)).toBeGreaterThan(0);
  });
  it("keeps unrelated tools out and ranks primary tasks first", () => {
    const compare = skillRanker("接口测试");
    const specialist = indexSkill(
      ["Postman"],
      [],
      SPECIALIST_TERMS["api-test-postman"],
    );
    expect(compare(specialist)).toBeLessThan(
      compare(indexSkill(["API Testing"], ["接口测试"], "")),
    );
    expect(skillRanker("Pytest 接口测试")(specialist)).toBe(-1);
  });
});

describe("directory titles", () => {
  it.each([
    ["en", "api-test-bruno", "api-test-bruno (EN)", "Bruno API Testing"],
    [
      "en",
      "api-test-postman",
      "Postman API Testing (EN)",
      "Postman API Testing",
    ],
    ["en", "api-testing", "API Testing", "API Testing"],
    ["zh-cn", "api-test-bruno", "API 测试（Bruno）", "API 测试（Bruno）"],
  ])("formats %s %s", (lang, slug, title, expected) => {
    expect(directoryTitle({ lang, slug, title })).toBe(expected);
  });
});
