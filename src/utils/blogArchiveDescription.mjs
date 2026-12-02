const localizedSeriesNames = {
  "AI 软件测试入门与实践：从会用到用好": {
    en: "Getting Started with AI for Software Testing: From First Use to Effective Practice",
    "zh-cn": "AI 软件测试入门与实践：从会用到用好",
  },
  "测试理论指南": {
    en: "Software Testing Theory Guide",
    "zh-cn": "测试理论指南",
  },
};

/** Keep archive URLs based on the source name while localizing visible series text. */
export function getBlogSeriesDisplayName(name, lang) {
  return localizedSeriesNames[name]?.[lang] ?? name;
}

/**
 * @param {{
 *   kind: "tag" | "series",
 *   name: string,
 *   totalItems: number,
 *   currentPage: number,
 *   totalPages: number,
 *   lang: string,
 *   featuredPosts?: { title: string, description?: string }[],
 * }} options
 */
export function buildBlogArchiveDescription({ kind, name, totalItems, currentPage, totalPages, lang, featuredPosts = [] }) {
  const pageContext = currentPage > 1
    ? lang === "zh-cn" ? `第 ${currentPage}/${totalPages} 页：` : `Page ${currentPage} of ${totalPages}: `
    : "";
  const postLabel = totalItems === 1 ? "post" : "posts";
  const highlights = featuredPosts
    .slice(0, 2)
    .map(({ title, description }) => {
      const cleanTitle = cleanArchiveText(title);
      const cleanDescription = cleanArchiveText(description || "");
      if (!cleanTitle) return "";
      return cleanDescription && !cleanDescription.includes(cleanTitle)
        ? `“${cleanTitle}”：${cleanDescription}`
        : `“${cleanTitle}”`;
    })
    .filter(Boolean);

  if (lang === "zh-cn") {
    if (highlights.length) {
      const articleLabel = kind === "tag" ? `“${name}”标签下` : `“${name}”系列`;
      const articleAction = kind === "tag" ? "收录" : "共收录";
      return truncateArchiveDescription(
        `${pageContext}${articleLabel}${articleAction} ${totalItems} 篇文章，内容包括${highlights.join("；")}。`,
      );
    }

    return kind === "tag"
      ? `${pageContext}浏览“${name}”标签下的 ${totalItems} 篇文章，涵盖软件测试、AI 测试、工具教程与工程实践。`
      : `${pageContext}阅读“${name}”系列的 ${totalItems} 篇文章，了解软件测试与 AI 测试方法、工具和项目实践。`;
  }

  if (highlights.length) {
    const articleLabel = kind === "tag" ? `posts tagged “${name}”` : `posts in the “${name}” series`;
    return truncateArchiveDescription(
      `${pageContext}Browse ${totalItems} ${articleLabel}, including ${highlights.join("; ")}.`,
    );
  }

  return kind === "tag"
    ? `${pageContext}Browse ${totalItems} ${postLabel} tagged “${name}” on software testing and AI testing, including tutorials, tools, and project practices.`
    : `${pageContext}Read ${totalItems} ${postLabel} in the “${name}” series, covering software testing and AI testing methods, tools, and project practices.`;
}

function cleanArchiveText(value) {
  return String(value)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateArchiveDescription(value) {
  const characters = Array.from(value);
  return characters.length > 175 ? `${characters.slice(0, 174).join("").trimEnd()}…` : value;
}
