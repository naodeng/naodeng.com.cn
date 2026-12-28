/**
 * @param {{
 *   description?: string,
 *   siteDescription?: string,
 *   pageContext?: string,
 *   suffix?: string,
 *   minLength?: number,
 *   maxLength?: number | null,
 *   appendContext?: boolean,
 * }} options
 */
export function buildMetaDescription({
  description,
  siteDescription,
  pageContext = "",
  suffix = "",
  minLength = 70,
  maxLength = null,
  appendContext = false,
}) {
  const rawDescription = String(description || siteDescription || "").trim();
  const normalizedSiteDescription = String(siteDescription || "").trim();
  const context = String(pageContext || "").trim();
  const hasDescription = Boolean(String(description || "").trim());
  const isDefaultDescription = !hasDescription || rawDescription === normalizedSiteDescription;
  const needsContext = rawDescription === normalizedSiteDescription ||
    (isDefaultDescription && rawDescription.length < minLength) ||
    (appendContext && rawDescription.length < minLength);
  const contextualDescription = needsContext && context
    ? `${context}: ${rawDescription} ${suffix}`.trim()
    : needsContext
      ? `${rawDescription} ${suffix}`.trim()
      : rawDescription;

  return maxLength !== null && contextualDescription.length > maxLength
    ? `${contextualDescription.slice(0, maxLength - 3).trimEnd()}…`
    : contextualDescription;
}

/** Add source text to a short summary when the opening content contributes useful detail. */
export function buildContentMetaDescription({ description, content, minLength = 70, maxLength = 155 }) {
  const summary = String(description || "").trim();
  if (summary.length >= minLength) return summary;

  const paragraphs = String(content || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\s*\n/);
  let result = summary;

  for (const paragraph of paragraphs) {
    const firstLine = paragraph.trim().split("\n", 1)[0] ?? "";
    if (!firstLine || /^(?:#{1,6}\s|>|```|---\s*$|[-*+]\s|\|\s|import\s|export\s|<|(?:原文|来源|学习来源|本文依据|免责声明)[:：])/.test(firstLine)) continue;

    const text = paragraph
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]*>/g, " ")
      .replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/gm, "")
      .replace(/[`*_~]/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 25) continue;

    const sentences = text.match(/[^.!?。！？]+[.!?。！？]?/g) ?? [text];
    for (const sentence of sentences) {
      const addition = sentence.trim();
      if (!addition || (result && (result.includes(addition) || addition.includes(result)))) continue;

      const remaining = maxLength - result.length - (result ? 1 : 0);
      if (remaining < 20) return result;
      result += `${result ? " " : ""}${addition.length > remaining
        ? `${Array.from(addition).slice(0, remaining - 1).join("").trimEnd()}…`
        : addition}`;
      if (result.length >= minLength || addition.length > remaining) return result;
    }
  }

  return result;
}

/**
 * 只采用面向读者的任务说明，避免把内部自检条目或提示词指令当成摘要。
 * @param {{name?: string, description: string, input?: string, output?: string, lang: "en" | "zh-cn"}} options
 */
export function buildQASkillMetaDescription({ name, description, input, output, lang }) {
  const zh = lang === "zh-cn";
  const intro = description.trim().replace(/([。.!?])\1+$/, "$1");
  let lead = intro;
  if (name && zh) {
    lead = /^需要(判断|验证|分析|检查|识别|设计|评估|从|围绕)/.test(intro)
      ? `${name} QA Skill 可用于${intro.slice(2)}`
      : `${name} QA Skill 使用指南。${intro}`;
  } else if (name) {
    const action = /^(?:You need to |Use (?:it|this skill) to |Use this skill when you need to )/i;
    const purpose = /^Use this skill when (?:you need |the work needs )/i;
    if (action.test(intro)) {
      lead = intro.replace(action, `Use the ${name} QA Skill to `);
    } else if (purpose.test(intro)) {
      lead = intro.replace(purpose, `Use the ${name} QA Skill for `);
    } else {
      lead = `${name} QA Skill guide. ${intro}`;
    }
  }
  const end = /[。！？.!?]$/.test(intro) ? "" : zh ? "。" : ".";
  const summary = lead + end;
  if (summary.length >= 70) return summary;

  const context = output || input;
  if (context) {
    const label = output ? (zh ? "技能预期输出" : "Output") : (zh ? "输入" : "Input");
    const value = context.trim().replace(/[。.]+$/, "");
    return zh ? `${summary}${label}：${value}。` : `${summary} ${label}: ${value}.`;
  }
  return zh
    ? `${summary}查看安装命令和调用示例，了解需要准备的输入、预期输出及适用场景。`
    : `${summary} See how to install and use the Skill, what to provide and what to expect.`;
}
