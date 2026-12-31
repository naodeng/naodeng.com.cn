import { describe, expect, it } from "vitest";
import {
  blogTagSlug,
  createBilingualBlogTagTranslations,
  decodeBlogTagRouteParam,
  groupBlogPostsByTag,
  normalizeBlogTag,
  shouldNoindexSkillTagArchivePair,
  type BlogTagPostLike,
} from "../../src/utils/blogTags";

const post = (id: string, tags: string[], title = "Example article"): BlogTagPostLike => ({
  id,
  data: { title, tags },
});

describe("blog tag taxonomy", () => {
  it("normalizes reviewed aliases while preserving distinct labels", () => {
    expect(normalizeBlogTag("zh-cn", "AI测试")).toBe("AI 测试");
    expect(normalizeBlogTag("zh-cn", "探索式测试")).toBe("探索性测试");
    expect(normalizeBlogTag("en", "Testing Strategy")).toBe("Test Strategy");
    expect(normalizeBlogTag("en", "Automation Testing")).toBe("Test Automation");
    expect(normalizeBlogTag("en", "AI in Testing")).toBe("AI in Testing");
  });

  it("groups aliases once per post and retains their old labels for redirects", () => {
    const groups = groupBlogPostsByTag([
      post("zh-cn/AI-Testing/post-1", ["AI 测试", "AI测试"], "AI 测试实践"),
      post("zh-cn/AI-Testing/post-2", ["AI测试"], "另一个 AI 测试案例"),
    ], "zh-cn");

    expect(groups).toEqual([
      {
        tag: "AI 测试",
        posts: [
          post("zh-cn/AI-Testing/post-1", ["AI 测试", "AI测试"], "AI 测试实践"),
          post("zh-cn/AI-Testing/post-2", ["AI测试"], "另一个 AI 测试案例"),
        ],
        aliases: ["AI测试"],
      },
    ]);
  });

  it("encodes complete tag labels and decodes legacy route parameters safely", () => {
    expect(blogTagSlug("en", "API / UI #2")).toBe("API%20%2F%20UI%20%232");
    expect(decodeBlogTagRouteParam("zh-cn", "AI%E6%B5%8B%E8%AF%95")).toBe("AI 测试");
    expect(decodeBlogTagRouteParam("en", "percent%tag")).toBe("percent%tag");
  });
});

describe("single-post skill tag archives", () => {
  function archive(lang: string, tag: string, slug = "api-contract-testing") {
    const id = `${lang}/AI-Testing/Awesome-QA-Skills/awesome-qa-skills-${slug}`;
    return { tag, posts: [post(id, [tag], lang === "en" ? `${tag} Skill: examples` : `${tag}：示例`)] };
  }
  const en = archive("en", "API Contract Testing");
  const zh = archive("zh-cn", "API 契约测试");
  const enNames = new Map([["api-contract-testing", "API Contract Testing"]]);
  const zhNames = new Map([["api-contract-testing", "API 契约测试"]]);

  it("requires matching names, article subjects and reviewed Skill IDs in both directions", () => {
    expect(shouldNoindexSkillTagArchivePair("en", en, enNames, zh, zhNames)).toBe(true);
    expect(shouldNoindexSkillTagArchivePair("zh-cn", zh, zhNames, en, enNames)).toBe(true);
    expect(shouldNoindexSkillTagArchivePair("en", en, enNames, undefined, zhNames)).toBe(false);
    expect(shouldNoindexSkillTagArchivePair("en", en, enNames, zh, new Map())).toBe(false);
    expect(shouldNoindexSkillTagArchivePair("en", zh, zhNames, en, enNames)).toBe(false);
    const other = archive("zh-cn", "API 错误契约测试", "api-error-contract-testing");
    expect(shouldNoindexSkillTagArchivePair("en", en, enNames, other,
      new Map([["api-error-contract-testing", other.tag]]))).toBe(false);
  });

  it("restores both languages when one archive gains another post", () => {
    const multi = { ...zh, posts: [...zh.posts, post("zh-cn/other", [zh.tag])] };
    expect(shouldNoindexSkillTagArchivePair("en", en, enNames, multi, zhNames)).toBe(false);
    expect(shouldNoindexSkillTagArchivePair("zh-cn", multi, zhNames, en, enNames)).toBe(false);
  });

  it("rejects incidental title mentions, generic tags and articles outside the series", () => {
    for (const candidate of [
      { ...en, tag: "Contract Testing" },
      { ...en, posts: [post("en/other", [en.tag], en.tag)] },
      { ...en, posts: [post(en.posts[0].id, [en.tag], "Other methods: API Contract Testing")] },
      { ...en, posts: [{ id: en.posts[0].id, data: {} }] },
    ]) {
      expect(shouldNoindexSkillTagArchivePair("en", candidate, enNames, zh, zhNames)).toBe(false);
    }
  });

  it.each(["llm-testing", "api-pagination-testing", "new-skill"])("keeps unapproved topics indexable (%s)", slug => {
    const english = archive("en", "Example", slug);
    const chinese = archive("zh-cn", "示例", slug);
    expect(shouldNoindexSkillTagArchivePair("en", english, new Map([[slug, english.tag]]),
      chinese, new Map([[slug, chinese.tag]]))).toBe(false);
  });
});

describe("bilingual tag matching", () => {
  it("maps tag translations from aligned bilingual articles when the mapping is one-to-one", () => {
    const translations = createBilingualBlogTagTranslations([
      post("en/AI-Testing/topic-one", ["LLM", "Test Scope Analysis"]),
      post("zh-cn/AI-Testing/topic-one", ["LLM", "测试范围分析"]),
    ]);

    expect(translations.en.get("test scope analysis")).toBe("测试范围分析");
    expect(translations["zh-cn"].get("测试范围分析")).toBe("Test Scope Analysis");
    expect(translations.en.has("llm")).toBe(false);
  });

  it("omits ambiguous, unpaired, and differently sized tag lists", () => {
    const translations = createBilingualBlogTagTranslations([
      post("en/AI-Testing/topic-one", ["AI Testing"]),
      post("zh-cn/AI-Testing/topic-one", ["AI 测试"]),
      post("en/AI-Testing/topic-two", ["AI Testing"]),
      post("zh-cn/AI-Testing/topic-two", ["AI 软件测试"]),
      post("en/AI-Testing/topic-three", ["Test Strategy", "Extra"]),
      post("zh-cn/AI-Testing/topic-three", ["测试策略"]),
      post("en/AI-Testing/unpaired", ["Unpaired Tag"]),
    ]);

    expect(translations.en.has("ai testing")).toBe(false);
    expect(translations["zh-cn"].has("ai 测试")).toBe(false);
    expect(translations.en.has("test strategy")).toBe(false);
    expect(translations.en.has("unpaired tag")).toBe(false);
  });
});
