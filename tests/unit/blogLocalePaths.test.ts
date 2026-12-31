import { describe, expect, it } from "vitest";
import { filterPublishedBlogPosts } from "../../src/utils/blogPublication";
import { createBlogLocaleResolver } from "../../src/utils/blogLocalePaths";

const posts = [
  ...["en", "zh-cn"].flatMap(lang => Array.from({ length: lang === "en" ? 5 : 3 }, (_, index) => ({
    id: `${lang}/AI-Testing/post-${index}`,
    data: { tags: ["LLM", lang === "en" ? "AI Testing" : "AI 测试"], series: [lang === "en" ? "Field Guides" : "实践指南"] },
  }))),
  { id: "zh-cn/AI-Testing/legacy-ai-tag", data: { tags: ["AI测试"] } },
  { id: "en/Performance-Testing/gatling-tool-tutorial1", data: {} },
  { id: "zh-cn/Performance-Testing/gatling-tool-intro1", data: {} },
];
const resolve = createBlogLocaleResolver(posts, 2);

describe("published blog language destinations", () => {
  it("keeps a published article's matching translation", () => {
    expect(resolve("/en/blog/ai-testing/post-0/", "zh-cn")).toEqual({ path: "/zh-cn/blog/ai-testing/post-0/", isEquivalent: true });
  });

  it("maps the historical Gatling filenames in both directions", () => {
    expect(resolve("/en/blog/performance-testing/gatling-tool-tutorial1/", "zh-cn")?.path).toBe("/zh-cn/blog/performance-testing/gatling-tool-intro1/");
    expect(resolve("/zh-cn/blog/performance-testing/gatling-tool-intro1/", "en")?.path).toBe("/en/blog/performance-testing/gatling-tool-tutorial1/");
  });

  it("offers the localized blog index when an article has no published translation", () => {
    expect(resolve("/en/blog/ai-testing/post-4/", "zh-cn")).toEqual({ path: "/zh-cn/blog/", isEquivalent: false });
  });

  it("does not advertise draft translations in either language", () => {
    const now = new Date("2026-08-31T12:00:00.000Z");
    const posts = filterPublishedBlogPosts([
      { id: "en/AI-Testing/zh-draft", data: { date: new Date("2026-08-30T12:00:00.000Z") } },
      { id: "zh-cn/AI-Testing/zh-draft", data: { date: new Date("2026-08-30T12:00:00.000Z"), draft: true } },
      { id: "zh-cn/AI-Testing/en-draft", data: { date: new Date("2026-08-30T12:00:00.000Z") } },
      { id: "en/AI-Testing/en-draft", data: { date: new Date("2026-08-30T12:00:00.000Z"), draft: true } },
    ], now);
    const resolvePublished = createBlogLocaleResolver(posts, 2);

    expect(resolvePublished("/en/blog/ai-testing/zh-draft/", "zh-cn")).toEqual({
      path: "/zh-cn/blog/",
      isEquivalent: false,
    });
    expect(resolvePublished("/zh-cn/blog/ai-testing/en-draft/", "en")).toEqual({
      path: "/en/blog/",
      isEquivalent: false,
    });
  });

  it("keeps a tag pagination route only when the target language has that page", () => {
    expect(resolve("/en/tags/LLM/page/2/", "zh-cn")).toEqual({ path: "/zh-cn/tags/LLM/page/2/", isEquivalent: true });
    expect(resolve("/en/tags/LLM/page/3/", "zh-cn")).toEqual({ path: "/zh-cn/tags/LLM/", isEquivalent: false });
  });

  it("links translated tag names to their paired localized archive and checks pagination there", () => {
    expect(resolve("/en/tags/AI%20Testing/page/2/", "zh-cn")).toEqual({
      path: "/zh-cn/tags/AI%20%E6%B5%8B%E8%AF%95/page/2/",
      isEquivalent: true,
    });
    expect(resolve("/en/tags/AI%20Testing/page/3/", "zh-cn")).toEqual({
      path: "/zh-cn/tags/AI%20%E6%B5%8B%E8%AF%95/",
      isEquivalent: false,
    });
    expect(resolve("/zh-cn/tags/AI%E6%B5%8B%E8%AF%95/", "en")).toEqual({
      path: "/en/tags/AI%20Testing/",
      isEquivalent: true,
    });
  });

  it("keeps translated tag links out when aligned posts give the tag conflicting translations", () => {
    const ambiguous = createBlogLocaleResolver([
      { id: "en/AI-Testing/topic-one", data: { tags: ["AI Testing"] } },
      { id: "zh-cn/AI-Testing/topic-one", data: { tags: ["AI 测试"] } },
      { id: "en/AI-Testing/topic-two", data: { tags: ["AI Testing"] } },
      { id: "zh-cn/AI-Testing/topic-two", data: { tags: ["AI 软件测试"] } },
    ], 2);
    expect(ambiguous("/en/tags/AI%20Testing/", "zh-cn")).toEqual({ path: "/zh-cn/tags/", isEquivalent: false });
  });

  it("does not link a same-name tag to the wrong translated archive", () => {
    const conflictingSameName = createBlogLocaleResolver([
      { id: "en/AI-Testing/topic-one", data: { tags: ["AI Coding"] } },
      { id: "zh-cn/AI-Testing/topic-one", data: { tags: ["AI 编码"] } },
      { id: "en/AI-Testing/topic-two", data: { tags: ["AI Coding"] } },
      { id: "zh-cn/AI-Testing/topic-two", data: { tags: ["AI Coding"] } },
    ], 2);

    expect(conflictingSameName("/zh-cn/tags/AI%20Coding/", "en")).toEqual({
      path: "/en/tags/",
      isEquivalent: false,
    });
    expect(conflictingSameName("/en/tags/AI%20Coding/", "zh-cn")).toEqual({
      path: "/zh-cn/tags/AI%20%E7%BC%96%E7%A0%81/",
      isEquivalent: true,
    });
  });

  it("uses the destination's series index when the series name differs by language", () => {
    expect(resolve("/en/series/Field%20Guides/page/2/", "zh-cn")).toEqual({ path: "/zh-cn/series/", isEquivalent: false });
  });

  it("preserves the current language's page", () => {
    expect(resolve("/en/series/Field%20Guides/page/3/", "en")?.path).toBe("/en/series/Field%20Guides/page/3/");
  });

  it("uses the localized blog index when the pagination page is unavailable", () => {
    expect(resolve("/en/blog/page/4/", "zh-cn")).toEqual({ path: "/zh-cn/blog/", isEquivalent: false });
  });

  it("leaves other content families to the existing route resolver", () => {
    expect(resolve("/en/AIWiki/ai-agent/", "zh-cn")).toBeNull();
  });
});
