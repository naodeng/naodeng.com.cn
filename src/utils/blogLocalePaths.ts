import {
  blogTagKeyForLookup,
  createBilingualBlogTagTranslations,
  normalizeBlogTag,
} from "@/utils/blogTags";
import type { Lang } from "@/i18n";

type BlogEntry = { id: string; data: { tags?: string[]; series?: string[] } };
type Destination = { path: string; isEquivalent: boolean };

// These translations predate the shared bilingual filenames. Keep their URLs stable.
const historicalPairs = [
  ["gatling-tool-tutorial1", "gatling-tool-intro1"],
  ["gatling-tool-tutorial2", "gatling-tool-intro2"],
  ["gatling-tool-tutorial-advanced-usage", "gatling-tool-intro-advanced-usage"],
  ["gatling-tool-tutorial-ci-cd-integration", "gatling-tool-intro-ci-cd-integration"],
];

/** Resolve public blog destinations without guessing translations from tag or series names. */
export function createBlogLocaleResolver(posts: BlogEntry[], pageSize: number) {
  const articles = new Set(posts.map(post => post.id.toLowerCase()));
  const groups = new Map<string, number>();
  const totals = new Map<string, number>();
  const localizedTags = new Map<string, Map<string, { tag: string; count: number }>>();
  for (const post of posts) {
    const lang = post.id.split("/")[0];
    totals.set(lang, (totals.get(lang) ?? 0) + 1);
    const canonicalTags = lang === "en" || lang === "zh-cn"
      ? new Set((post.data.tags ?? []).map(label => normalizeBlogTag(lang as Lang, label)))
      : new Set(post.data.tags ?? []);
    for (const label of canonicalTags) {
      const key = `${lang}/tags/${label}`;
      groups.set(key, (groups.get(key) ?? 0) + 1);
      if (lang === "en" || lang === "zh-cn") {
        const tagKey = blogTagKeyForLookup(label);
        if (!localizedTags.has(lang)) localizedTags.set(lang, new Map());
        const index = localizedTags.get(lang)!;
        const existing = index.get(tagKey);
        index.set(tagKey, { tag: existing?.tag ?? label, count: (existing?.count ?? 0) + 1 });
      }
    }
    for (const label of new Set(post.data.series ?? [])) {
      const key = `${lang}/series/${label}`;
      groups.set(key, (groups.get(key) ?? 0) + 1);
    }
  }
  const tagTranslations = createBilingualBlogTagTranslations(posts);

  return (pathname: string, targetLang: string): Destination | null => {
    const match = pathname.match(/^\/(en|zh-cn)\/(blog|tags|series)(?:\/(.*?))?\/?$/);
    if (!match) return null;
    const [, sourceLang, section, tail = ""] = match;
    const destination = `/${targetLang}/${section}/`;
    if (!tail) return { path: destination, isEquivalent: true };
    if (sourceLang === targetLang) return { path: pathname, isEquivalent: true };

    if (section === "blog") {
      const pagination = tail.match(/^page\/(\d+)$/);
      if (pagination) {
        const available = Number(pagination[1]) <= Math.ceil((totals.get(targetLang) ?? 0) / pageSize);
        return { path: available ? `${destination}${tail}/` : destination, isEquivalent: available };
      }
      let article = tail.toLowerCase();
      if (!articles.has(`${targetLang}/${article}`) && article.startsWith("performance-testing/")) {
        const sourceIndex = sourceLang === "en" ? 0 : 1;
        const pair = historicalPairs.find(pair => article === `performance-testing/${pair[sourceIndex]}`);
        if (pair) article = `performance-testing/${pair[1 - sourceIndex]}`;
      }
      const available = articles.has(`${targetLang}/${article}`);
      return { path: available ? `${destination}${article}/` : destination, isEquivalent: available };
    }

    const group = tail.match(/^(.*?)(?:\/page\/(\d+))?$/)!;
    let decodedLabel = group[1];
    try {
      decodedLabel = decodeURIComponent(group[1]);
    } catch {
      // Preserve a literal percent sign in a legacy tag or series name.
    }
    const label = section === "tags" ? normalizeBlogTag(sourceLang as Lang, decodedLabel) : decodedLabel;
    const sourceTagKey = blogTagKeyForLookup(label);
    const translatedTag = section === "tags"
      ? tagTranslations[sourceLang as Lang].get(sourceTagKey)
      : undefined;
    const targetTag = translatedTag ?? label;
    const targetTranslationBack = section === "tags"
      ? tagTranslations[targetLang as Lang].get(blogTagKeyForLookup(targetTag))
      : undefined;
    const hasReciprocalTranslation = section !== "tags" || (
      translatedTag
        ? targetTranslationBack !== undefined && blogTagKeyForLookup(targetTranslationBack) === sourceTagKey
        : targetTranslationBack === undefined || blogTagKeyForLookup(targetTranslationBack) === sourceTagKey
    );
    const targetLabel = section === "tags"
      ? (hasReciprocalTranslation ? localizedTags.get(targetLang)?.get(blogTagKeyForLookup(targetTag))?.tag : undefined)
      : targetTag;
    const count = targetLabel
      ? groups.get(`${targetLang}/${section}/${targetLabel}`) ?? 0
      : 0;
    if (!count || !targetLabel) return { path: destination, isEquivalent: false };
    const available = Number(group[2] ?? 1) <= Math.ceil(count / pageSize);
    const base = `${destination}${encodeURIComponent(targetLabel)}/`;
    return {
      path: available && group[2] ? `${base}page/${group[2]}/` : base,
      isEquivalent: available,
    };
  };
}
