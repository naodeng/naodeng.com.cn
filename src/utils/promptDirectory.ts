import type { PromptRegistryEntry } from "../data/promptRegistry";

export type PromptDirectoryEntry = Pick<PromptRegistryEntry,
  "id" | "slug" | "title" | "areaKey" | "areaLabel" | "taskKey" | "taskLabel" |
  "variant" | "complexity" | "platform" | "inputs" | "outputs" | "searchText" | "aliases" | "order"
> & { alternate: string };

export const promptShortcuts = [
  ["requirements-analysis", "需求分析", "Requirements"],
  ["test-case-writing", "写测试用例", "Test cases"],
  ["api-testing", "接口测试", "API testing"],
  ["automation-testing", "自动化测试", "Automation"],
  ["performance-testing", "性能测试", "Performance"],
  ["bug-analysis", "缺陷分析", "Bug analysis"],
] as const;

const purposes: Record<string, [string, string]> = {
  "requirements-analysis": ["需求文档 → 待澄清问题与风险清单", "Requirements → open questions and risks"],
  "test-strategy": ["项目范围与约束 → 测试重点和准入条件", "Scope and constraints → coverage priorities and entry criteria"],
  "test-case-writing": ["业务规则 → 带步骤和预期结果的用例", "Business rules → test steps and expected results"],
  "api-testing": ["接口契约 → 参数边界与异常响应检查", "API contract → boundary and error checks"],
  "ui-test-playwright": ["页面操作路径 → Playwright 脚本与断言", "User flows → Playwright scripts and assertions"],
  "release-readiness-review": ["测试证据 → 发布风险与放行建议", "Test evidence → release risks and go-live guidance"],
  "automation-testing": ["回归场景 → 自动化方案与维护建议", "Regression scenarios → automation and maintenance plan"],
  "performance-testing": ["负载目标 → 压测场景与性能指标", "Load targets → workload scenarios and metrics"],
  "bug-analysis": ["缺陷现象与日志 → 原因假设与验证步骤", "Symptoms and logs → hypotheses and verification steps"],
};

export function promptLabels(zh: boolean): Record<string, string> {
  return {
    standard: zh ? "默认版" : "Standard", plus: zh ? "增强版" : "Plus", lite: zh ? "精简版" : "Lite",
    web: "Web", mobile: zh ? "移动端" : "Mobile",
    basic: zh ? "基础" : "Basic", intermediate: zh ? "中级" : "Intermediate", advanced: zh ? "高级" : "Advanced",
  };
}

export const featuredPrompts = ["requirements-analysis", "test-strategy", "test-case-writing", "api-testing", "ui-test-playwright", "release-readiness-review"];

export const PROMPT_PAGE_SIZE = 12;

export function promptPagePath(lang: string, page: number) {
  return page === 1 ? `/${lang}/prompts/` : `/${lang}/prompts/page/${page}/`;
}

// 服务端卡片和 ItemList 使用同一推荐顺序。
type PromptOrder = Pick<PromptRegistryEntry, "id" | "order">;
export function comparePrompts(a: PromptOrder, b: PromptOrder) {
  const priority = (id: string) => featuredPrompts.includes(id) ? featuredPrompts.indexOf(id) : 1000;
  return priority(a.id) - priority(b.id) || a.order - b.order || a.id.localeCompare(b.id);
}

// 默认目录使用可直接访问的地址，筛选后的页码只操作当前结果集。
export function promptPaginationHtml(
  { page, pages, numbers }: { page: number; pages: number; numbers: number[] },
  lang: string, useLinks: boolean, suffix = "",
) {
  const control = (n: number, label: string) => {
    if (n < 1 || n > pages) return `<button type="button" disabled>${label}</button>`;
    if (n === page) return `<button type="button" aria-current="page">${label}</button>`;
    if (useLinks) return `<a href="${escapePromptHtml(promptPagePath(lang, n) + suffix)}">${label}</a>`;
    return `<button type="button" data-page="${n}">${label}</button>`;
  };
  return control(page - 1, lang === "zh-cn" ? "上一页" : "Previous") +
    numbers.map((n, i) => (i && n > numbers[i - 1] + 1 ? "<span>…</span>" : "") + control(n, String(n))).join("") +
    control(page + 1, lang === "zh-cn" ? "下一页" : "Next");
}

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
  "automation-engineering": '<path d="M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4"/>',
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
      <button type="button" class="prompt-star" data-save="${esc(entry.id)}" aria-label="${star} ${title}" aria-pressed="${saved}">${saved ? "★" : "☆"}</button></div>
      <p class="prompt-purpose">${esc(purposes[entry.id]?.[zh ? 0 : 1] ?? [entry.inputs[0], entry.outputs[0]].join(" → "))}</p>
      <div class="prompt-card-foot"><span class="prompt-tag">${esc(entry.areaLabel)}${entry.variant !== "standard" ? " · " + esc(promptLabels(zh)[entry.variant]) : ""}</span>
      <a data-open="${esc(entry.id)}" href="/${lang}/prompts/${encodeURIComponent(entry.slug)}/">${label} ↗</a></div>
    </article></li>`;
}

const normalise = (s: string) => s.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function indexPrompt(entry: PromptDirectoryEntry) {
  const names = [entry.title, entry.alternate, entry.id].map(normalise);
  const aliases = entry.aliases.map(normalise);
  const shortcut = promptShortcuts.find(([id]) => id === entry.id);
  const shortcuts = shortcut ? shortcut.slice(1).map(normalise) : [];
  const fields = [...names, ...aliases, ...shortcuts, normalise(entry.searchText)];
  return { names, aliases, shortcuts, fields };
}

export function promptRanker(query: string) {
  const original = normalise(query);
  const q = original.replace(/^(?:编写|撰写|写|设计)(?=测试用例|用例)/, "").replace(/^分析需求$/, "需求分析");
  const words = q.split(/\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu);
  return ({ names, aliases, shortcuts, fields }: ReturnType<typeof indexPrompt>) => {
    if (!q) return 0;
    if (shortcuts.includes(original)) return 6;
    if (names.includes(q)) return 5;
    if (names.some(name => name.includes(q))) return 4;
    if (aliases.some(alias => alias.includes(q))) return 3;
    return words.every(word => fields.some(field => field.includes(word))) ? 1 : -1;
  };
}
