import { describe, expect, it } from "vitest";
import { escapePromptHtml, promptCardHtml, indexPrompt, promptRanker, promptDisplayTitle, type PromptDirectoryEntry } from "@/utils/promptDirectory";

const entry: PromptDirectoryEntry = {
  id: "requirements-analysis", slug: "requirements-analysis", title: "需求分析 Prompt",
  alternate: "Requirements Analysis Prompt", areaKey: "requirements-planning", areaLabel: "需求规划",
  taskKey: "requirements-analysis", taskLabel: "分析需求", variant: "standard", complexity: "intermediate",
  inputs: ["PRD"], outputs: ["风险清单"], searchText: "需求分析 requirements analysis PRD 风险清单",
  aliases: ["requirements"], order: 1,
};

const promptDirectoryRank = (item: PromptDirectoryEntry, query: string) => promptRanker(query)(indexPrompt(item));

describe("prompt directory", () => {
  it("ranks bilingual names, aliases and inputs and rejects unmatched terms", () => {
    expect(promptDirectoryRank(entry, "")).toBe(0);
    expect(promptDirectoryRank(entry, "Requirements Analysis Prompt")).toBe(5);
    expect(promptDirectoryRank(entry, "需求分析")).toBe(6);
    expect(promptDirectoryRank(entry, "requirements")).toBe(6);
    expect(promptDirectoryRank(entry, "PRD 风险清单")).toBe(1);
    expect(promptDirectoryRank(entry, "missing")).toBe(-1);
    expect(promptDirectoryRank({ ...entry, searchText: "测试用例" }, "写测试用例")).toBe(1);
    expect(promptDirectoryRank(entry, "分析需求")).toBe(4);
    expect(promptDirectoryRank({ ...entry, title: "Other", alternate: "", id: "other", aliases: ["special"] }, "special")).toBe(3);
  });
  it("escapes content and renders saved and variant states", () => {
    expect(escapePromptHtml('<a & "x">')).toBe("&lt;a &amp; &quot;x&quot;&gt;");
    expect(promptDisplayTitle("Requirements Analysis Prompt")).toBe("Requirements Analysis");
    expect(promptDisplayTitle("需求分析提示词")).toBe("需求分析");
    const html = promptCardHtml({ ...entry, title: "<script>", variant: "plus" }, "en", true);
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("Plus");
    expect(html).toContain("/en/prompts/requirements-analysis/");
  });
});

it("renders localized card actions and fallback summaries without exposing raw identifiers", () => {
  const standard = promptCardHtml(entry, "zh-cn");
  expect(standard).toContain("收藏 需求分析");
  expect(standard).toContain("需求文档 → 待澄清问题与风险清单");
  expect(standard).not.toContain(" · standard");
  const other = { ...entry, id: "other", alternate: "", variant: "lite" as const };
  expect(promptCardHtml(other, "zh-cn", true)).toContain("取消收藏 需求分析");
  expect(promptCardHtml(other, "zh-cn")).toContain("精简版");
  expect(promptCardHtml(other, "en")).toContain("PRD → 风险清单");
  expect(promptCardHtml(other, "en")).not.toContain("<small>");
});
