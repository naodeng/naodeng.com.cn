import type { PromptRegistryEntry } from "../data/promptRegistry";

export type PromptDirectoryEntry = Pick<PromptRegistryEntry,
  "id" | "slug" | "title" | "areaKey" | "areaLabel" | "taskKey" | "taskLabel" |
  "variant" | "complexity" | "platform" | "inputs" | "outputs" | "searchText" | "aliases" | "order"
> & { alternate: string };

export const featuredPrompts = ["requirements-analysis", "test-strategy", "test-case-writing", "api-testing", "ui-test-playwright", "release-readiness-review"];

export function promptDisplayTitle(title: string) {
  return title.replace(/\s+Prompt$/i, "").replace(/\s*提示词$/, "");
}

export function escapePromptHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

const icons: Record<string, string> = {
  "requirements-planning": '<path d="M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7"/>',
  "test-analysis-design": '<path d="M9 5h11 M9 12h11 M9 19h11 M3 5l1 1 3-3 M3 12l1 1 3-3 M3 19l1 1 3-3"/>',
  "api-integration": '<path d="m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16"/>',
  "automation-engineering": '<path d="m8 6-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16"/>',
  "performance-reliability": '<path d="M3 17a9 9 0 1 1 18 0 M12 14l5-6"/><circle cx="12" cy="15" r="2"/>',
  "security-accessibility": '<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6z M8 12l3 3 5-6"/>',
  "data-environment": '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5 M4 12c0 4 16 4 16 0"/>',
  "quality-governance": '<path d="M5 3h14v18H5z M8 12l3 3 5-7"/>',
  "release-observability": '<path d="M3 18h18 M5 14l5-5 4 3 6-8 M15 4h5v5"/>',
  "ai-llm": '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
};

export function promptCardHtml(entry: PromptDirectoryEntry, lang: string, saved = false) {
  const zh = lang === "zh-cn";
  const esc = escapePromptHtml;
  const title = esc(promptDisplayTitle(entry.title));
  const icon = icons[entry.areaKey] || icons["requirements-planning"];
  const label = zh ? "查看提示词" : "View prompt";
  const star = zh ? (saved ? "取消收藏" : "收藏") : (saved ? "Remove from saved" : "Save");
  return `<li class="prompt-item" data-prompt-card data-area="${esc(entry.areaKey)}">
    <article class="prompt-card">
      <div class="prompt-card-head"><span class="prompt-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></span>
      <div class="prompt-card-title"><h2>${title}</h2>${entry.alternate ? `<small>${esc(promptDisplayTitle(entry.alternate))}</small>` : ""}</div>
      <button type="button" class="prompt-star" data-save="${esc(entry.id)}" aria-label="${star}" aria-pressed="${saved}">${saved ? "★" : "☆"}</button></div>
      <p class="prompt-purpose">${esc(entry.inputs[0] || "")} → ${esc(entry.outputs[0] || "")}</p>
      <div class="prompt-card-foot"><span class="prompt-tag">${esc(entry.areaLabel)}${entry.variant !== "standard" ? " · " + esc(entry.variant) : ""}</span>
      <a data-open="${esc(entry.id)}" href="/${lang}/prompts/${encodeURIComponent(entry.slug)}/">${label} ↗</a></div>
    </article></li>`;
}

export function promptDirectoryRank(entry: PromptDirectoryEntry, query: string) {
  const normalise = (s: string) => s.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const q = normalise(query)
    .replace(/^(?:编写|撰写|写|设计)(?=测试用例|用例)/, "")
    .replace(/^分析需求$/, "需求分析");
  if (!q) return 0;
  const names = [entry.title, entry.alternate, entry.id].map(normalise);
  const fields = [...names, normalise(entry.searchText), ...entry.aliases.map(normalise)];
  if (!q.split(/\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu).every((word) => fields.some((field) => field.includes(word)))) return -1;
  if (names.includes(q)) return 5;
  if (names.some((name) => name.includes(q))) return 4;
  if (entry.aliases.some((alias) => normalise(alias).includes(q))) return 3;
  return 1;
}
