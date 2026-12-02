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
 * @param {{
 *   description: string,
 *   input: string,
 *   output: string,
 *   lang: "en" | "zh-cn",
 * }} options
 */
export function buildQASkillMetaDescription({ description, input, output, lang }) {
  const outputDetail = String(output || "").trim();
  const inputDetail = String(input || "").trim();
  const outputPart = outputDetail
    ? lang === "zh-cn" ? `输出：${outputDetail}。` : `Output: ${outputDetail}.`
    : "";
  const inputPart = inputDetail
    ? lang === "zh-cn" ? `输入：${inputDetail}。` : `Input: ${inputDetail}.`
    : "";
  const build = (parts) => buildMetaDescription({
    description,
    suffix: parts.filter(Boolean).join(lang === "zh-cn" ? "" : " "),
    minLength: 70,
    maxLength: null,
    appendContext: true,
  });

  const withOutput = build([outputPart]);
  if (withOutput.length >= 70 || !inputPart) return withOutput;

  const followUp = lang === "zh-cn"
    ? "供团队评审与后续跟进。"
    : "For team review and follow-up.";
  const withOutputAndFollowUp = build([outputPart, followUp]);
  if (withOutputAndFollowUp.length >= 70) return withOutputAndFollowUp;

  const withInput = build([outputPart, inputPart]);
  if (withInput.length >= 70) return withInput;

  return build([outputPart, inputPart, followUp]);
}
