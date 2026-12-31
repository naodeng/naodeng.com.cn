import type { Lang } from "@/i18n";

export type BlogTagPostLike = {
  id: string;
  data: {
    title?: string;
    tags?: string[];
  };
};

export type BlogTagGroup<T extends BlogTagPostLike> = {
  tag: string;
  posts: T[];
  aliases: string[];
};

const TAG_ALIASES: Record<Lang, Record<string, string>> = {
  en: {
    "automation testing": "Test Automation",
    "testing strategy": "Test Strategy",
  },
  "zh-cn": {
    "ai测试": "AI 测试",
    "探索式测试": "探索性测试",
  },
};

// 只对已逐对审阅的归档降索引。新主题默认保留，增补前须复核两种语言的搜索表现。
const REVIEWED_DUPLICATE_SKILLS = new Set([
  "ai-assisted-testing",
  "ai-feature-release-workflow",
  "ai-feature-testing",
  "ai-generated-code-review",
  "ai-safety-testing",
  "api-contract-testing",
  "api-error-contract-testing",
  "api-idempotency-testing",
  "automation-roi-analysis",
  "capacity-planning-analysis",
  "circuit-breaker-testing",
  "cross-browser-testing",
  "database-design-quality-review",
  "dependency-failure-testing",
  "disaster-recovery-testing",
  "distributed-trace-analysis",
  "failover-testing",
  "mcp-server-testing",
  "observability-design-review",
  "performance-result-analysis",
  "performance-workload-modeling",
  "pr-test-impact-analysis",
  "product-quality-perspective",
  "production-incident-analysis",
  "project-delivery-perspective",
  "qa-quality-perspective",
  "quality-dashboard-design",
  "quality-debt-analysis",
  "quality-maturity-assessment",
  "quality-metrics-design",
  "quality-productivity-metrics",
  "rag-quality-testing",
  "rag-retrieval-testing",
  "recovery-testing",
  "regression-scope-analysis",
  "reliability-testing",
  "resilience-testing",
  "retry-testing",
  "skill-security-review",
  "structured-output-testing",
  "technical-design-quality-review",
  "technical-quality-perspective",
  "test-code-review",
  "test-data-requirement-analysis",
  "test-gap-analysis",
  "test-runtime-optimization",
  "test-suite-health-analysis",
  "threat-modeling",
  "ui-test-selector-review",
  "ui-test-wait-strategy-review",
  "visual-regression-testing",
]);

function tagKey(tag: string) {
  return tag.normalize("NFKC").replace(/\s+/g, " ").trim().toLocaleLowerCase("en-US");
}

/** Return the editorial label used by tag archives, links, and tag translations. */
export function normalizeBlogTag(lang: Lang, tag: string): string {
  const cleaned = tag.normalize("NFC").replace(/\s+/g, " ").trim();
  return TAG_ALIASES[lang][tagKey(cleaned)] ?? cleaned;
}

/** Encode a canonical tag label for a visible URL. */
export function blogTagSlug(lang: Lang, tag: string): string {
  return encodeURIComponent(normalizeBlogTag(lang, tag));
}

/** Keep Astro route parameters readable while escaping a slash inside a tag. */
export function blogTagRouteParam(tag: string): string {
  const value = tag.trim();
  return value.includes("/") ? encodeURIComponent(value) : value;
}

export function decodeBlogTagRouteParam(lang: Lang, tag: string): string {
  let decoded = tag;
  try {
    decoded = decodeURIComponent(tag);
  } catch {
    // A literal percent sign in a historical tag is not a percent escape.
  }
  return normalizeBlogTag(lang, decoded);
}

/** Group published posts after curated aliases have been applied. */
export function groupBlogPostsByTag<T extends BlogTagPostLike>(posts: T[], lang: Lang): BlogTagGroup<T>[] {
  const groups = new Map<string, { posts: T[]; postIds: Set<string>; aliases: Set<string> }>();

  for (const post of posts) {
    for (const originalTag of post.data.tags ?? []) {
      if (typeof originalTag !== "string") continue;
      const tag = normalizeBlogTag(lang, originalTag);
      if (!tag) continue;

      let group = groups.get(tag);
      if (!group) {
        group = { posts: [], postIds: new Set(), aliases: new Set() };
        groups.set(tag, group);
      }

      if (originalTag.trim() !== tag) group.aliases.add(originalTag);
      if (!group.postIds.has(post.id)) {
        group.posts.push(post);
        group.postIds.add(post.id);
      }
    }
  }

  return [...groups].map(([tag, group]) => ({
    tag,
    posts: group.posts,
    aliases: [...group.aliases],
  }));
}

// 仅容忍大小写、空白和连字符差异，保留 C++、C# 等有意义的符号。
function topicKey(value: string) {
  return tagKey(value).replace(/[\s-]+/g, " ");
}

type Archive = Pick<BlogTagGroup<BlogTagPostLike>, "tag" | "posts">;
type SkillNames = ReadonlyMap<string, string>;

/** 文件、文章主题、标签和对应语言的 Skill 名称必须指向同一个主题。 */
function duplicateSkill(lang: Lang, group: Archive, names: SkillNames) {
  if (group.posts.length !== 1) return;
  const post = group.posts[0];
  const match = /^(en|zh-cn)\/ai-testing\/awesome-qa-skills\/awesome-qa-skills-([^/]+)$/.exec(post.id.toLowerCase());
  if (!match || match[1] !== lang) return;
  const slug = match[2];
  if (!REVIEWED_DUPLICATE_SKILLS.has(slug)) return;
  const name = names.get(slug);
  const tag = topicKey(group.tag);
  if (!name || topicKey(name) !== tag) return;
  const subject = topicKey((post.data.title ?? "").split(/[:：]/, 1)[0]);
  if (subject === tag || subject === tag + " skill") return slug;
}

/** 缺少译文、Skill 不同或任一语言新增文章时，两边都保留索引。 */
export function shouldNoindexSkillTagArchivePair(
  lang: Lang,
  group: Archive,
  names: SkillNames,
  counterpart: Archive | undefined,
  counterpartNames: SkillNames,
): boolean {
  if (!counterpart) return false;
  const slug = duplicateSkill(lang, group, names);
  return !!slug && slug === duplicateSkill(lang === "en" ? "zh-cn" : "en", counterpart, counterpartNames);
}

/**
 * Infer a translated tag only from matching bilingual blog files with aligned
 * tag lists, and omit any mapping that is not one-to-one across the corpus.
 */
export function createBilingualBlogTagTranslations<T extends BlogTagPostLike>(posts: T[]) {
  const articlePairs = new Map<string, Partial<Record<Lang, T>>>();
  for (const post of posts) {
    const [rawLang, ...articlePath] = post.id.split("/");
    if (rawLang !== "en" && rawLang !== "zh-cn") continue;
    const key = articlePath.join("/").toLocaleLowerCase("en-US");
    if (!articlePairs.has(key)) articlePairs.set(key, {});
    articlePairs.get(key)![rawLang] = post;
  }

  const enToZhCandidates = new Map<string, { tag: string; targets: Set<string> }>();
  const zhToEnCandidates = new Map<string, { tag: string; targets: Set<string> }>();
  for (const pair of articlePairs.values()) {
    const en = pair.en;
    const zh = pair["zh-cn"];
    if (!en || !zh || (en.data.tags?.length ?? 0) !== (zh.data.tags?.length ?? 0)) continue;

    for (let index = 0; index < (en.data.tags?.length ?? 0); index += 1) {
      const enTag = normalizeBlogTag("en", en.data.tags![index]);
      const zhTag = normalizeBlogTag("zh-cn", zh.data.tags![index]);
      const enKey = tagKey(enTag);
      const zhKey = tagKey(zhTag);
      if (!enTag || !zhTag || enKey === zhKey) continue;

      const enCandidate = enToZhCandidates.get(enKey) ?? { tag: enTag, targets: new Set<string>() };
      enCandidate.targets.add(zhKey);
      enToZhCandidates.set(enKey, enCandidate);
      const zhCandidate = zhToEnCandidates.get(zhKey) ?? { tag: zhTag, targets: new Set<string>() };
      zhCandidate.targets.add(enKey);
      zhToEnCandidates.set(zhKey, zhCandidate);
    }
  }

  const translations: Record<Lang, Map<string, string>> = { en: new Map(), "zh-cn": new Map() };
  for (const [enKey, candidate] of enToZhCandidates) {
    if (candidate.targets.size !== 1) continue;
    const zhKey = [...candidate.targets][0];
    const reverse = zhToEnCandidates.get(zhKey);
    if (!reverse || reverse.targets.size !== 1 || !reverse.targets.has(enKey)) continue;
    translations.en.set(enKey, reverse.tag);
    translations["zh-cn"].set(zhKey, candidate.tag);
  }
  return translations;
}

export function blogTagKeyForLookup(tag: string) {
  return tagKey(tag);
}
