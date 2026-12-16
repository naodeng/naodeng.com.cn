import { promptCardHtml, promptDirectoryRank, escapePromptHtml, type PromptDirectoryEntry } from "@/utils/promptDirectory";
import { skillPage } from "@/utils/qaskillsFilter";
import { readSet, persist } from "@/components/qaskills/storage";

type Option = { key: string; label: string };
type DirectoryData = { entries: PromptDirectoryEntry[]; areas: Option[]; tasks: Option[]; lang: "zh-cn" | "en" };
const root = document.querySelector<HTMLElement>("[data-prompt-directory]");
if (root) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const { entries, areas, tasks, lang } = JSON.parse(find("#pd-data").textContent || "{}") as DirectoryData;
  const zh = lang === "zh-cn";
  const t = (cn: string, en: string) => zh ? cn : en;
  const esc = escapePromptHtml;
  const available = new Set(entries.map(e => e.id));
  let saved = readSet("prompts.saved", available);
  let recent = readSet("prompts.recent", available);
  let view = "all", area = "", task = "", variant = "", platform = "", level = "", page = 1;
  const search = find<HTMLInputElement>("#prompt-directory-search");
  const size = find<HTMLSelectElement>("#pd-size");
  const sort = find<HTMLSelectElement>("#pd-sort");
  const cards = find("#pd-cards");
  const dialog = find<HTMLDialogElement>("#pd-dialog");
  const sidebar = find("#pd-sidebar");
  const drawer = find("#pd-drawer-filters");
  const clear = find<HTMLButtonElement>(".pd-search-clear");

  function readUrl() {
    const p = new URLSearchParams(location.search);
    search.value = p.get("q") || "";
    area = areas.some(x => x.key === p.get("area")) ? p.get("area")! : "";
    task = tasks.some(x => x.key === p.get("task")) ? p.get("task")! : "";
    variant = ["standard","lite","plus"].includes(p.get("variant") || "") ? p.get("variant")! : "";
    platform = ["web","mobile"].includes(p.get("platform") || "") ? p.get("platform")! : "";
    level = ["basic","intermediate","advanced"].includes(p.get("level") || "") ? p.get("level")! : "";
    view = ["all","tasks","flows","saved","recent"].includes(p.get("view") || "") ? p.get("view")! : "all";
    size.value = ["12","24","48"].includes(p.get("size") || "") ? p.get("size")! : "12";
    sort.value = p.get("sort") === "name" ? "name" : "rank";
    cards.classList.toggle("pd-list", p.get("layout") === "list");
    page = Number(p.get("page") || 1);
  }

  function writeUrl() {
    const p = new URLSearchParams();
    for (const [key, value] of Object.entries({
      q: search.value.trim(), area, task, variant, platform, level,
      view: view === "all" ? "" : view, size: size.value === "12" ? "" : size.value,
      sort: sort.value === "rank" ? "" : sort.value,
      layout: cards.classList.contains("pd-list") ? "list" : "", page: page === 1 ? "" : String(page),
    })) if (value) p.set(key, value);
    history.replaceState({}, "", location.pathname + (p.size ? "?" + p.toString() : "") + location.hash);
  }

  function facet(key: string, value: string, label: string, selected: boolean, count?: number) {
    return `<button type="button" class="pd-facet" data-facet="${key}" data-value="${esc(value)}" aria-pressed="${selected}"><span>${esc(label)}</span>${count === undefined ? "" : `<span>${count}</span>`}</button>`;
  }

  function filters(target: HTMLElement, matches: PromptDirectoryEntry[]) {
    const expanded = target.querySelector("details")?.open ?? false;
    target.innerHTML = `<h3>${t("QA 领域","QA areas")}</h3>` +
      facet("area", "", t("全部","All"), !area, matches.length) +
      areas.map(x => facet("area", x.key, x.label, area === x.key, matches.filter(e => e.areaKey === x.key).length)).join("") +
      `<details ${expanded ? "open" : ""}><summary>${t("更多筛选","More filters")}</summary><h3>${t("版本","Variant")}</h3>` +
      [["",t("全部版本","All variants")],["standard",t("默认版","Standard")],["plus","Plus"],...(entries.some(e => e.variant === "lite") ? [["lite","Lite"]] : [])]
        .map(([v,l]) => facet("variant",v,l,variant === v)).join("") +
      `<h3>${t("适用平台","Platform")}</h3>` + [["",t("全部平台","All platforms")],["web","Web"],["mobile",t("移动端","Mobile")]]
        .map(([v,l]) => facet("platform",v,l,platform === v)).join("") +
      (level ? `<h3>${t("难度","Level")}</h3>` + facet("level","",t("清除难度","Clear level"),false) : "") + "</details>";
  }

  function render(resetPage = false) {
    if (resetPage) page = 1;
    const scores = entries.map(e => ({ e, score: promptDirectoryRank(e, search.value) }));
    // 多词查询优先显示名称或 ID 中完整匹配的结果。
    const filtered = scores.filter(({e,score}) => score >= 0 && (!task || e.taskKey === task) &&
      (!variant || e.variant === variant) && (!platform || e.platform === platform) &&
      (!level || e.complexity === level) && (view !== "saved" || saved.has(e.id)) &&
      (view !== "recent" || recent.has(e.id)));
    const hasTitleMatch = /\s/.test(search.value.trim()) && filtered.some(({score,e}) => score >= 4 && (!area || e.areaKey === area));
    const base = hasTitleMatch ? filtered.filter(({score}) => score >= 4) : filtered;
    const rows = base.filter(({e}) => !area || e.areaKey === area);
    const recency = [...recent].reverse();
    rows.sort((a,b) => view === "recent" ? recency.indexOf(a.e.id) - recency.indexOf(b.e.id) :
      sort.value === "name" ? a.e.title.localeCompare(b.e.title, lang) :
      b.score - a.score); // 稳定排序保留服务端推荐顺序。
    const pagination = skillPage(rows.length, page, Number(size.value));
    page = pagination.page;
    cards.innerHTML = rows.slice(pagination.start, pagination.end).map(({e}) => promptCardHtml(e, lang, saved.has(e.id))).join("");
    find("#pd-count").textContent = `${rows.length} ${t("个提示词","prompts")}` +
      (rows.length ? ` · ${pagination.start + 1}–${pagination.end}` : "");
    find("#pd-empty").hidden = rows.length > 0;
    find("#pd-saved-count").textContent = " " + saved.size;
    clear.hidden = !search.value;
    find("#pd-task-panel").hidden = view !== "tasks";
    find("#pd-flow-panel").hidden = view !== "flows";
    find("#pd-clear-recent").hidden = view !== "recent" || recent.size === 0;
    root!.querySelectorAll<HTMLButtonElement>("[data-view]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    root!.querySelectorAll<HTMLButtonElement>("[data-task]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.task === task)));
    find("#pd-grid").setAttribute("aria-pressed", String(!cards.classList.contains("pd-list")));
    find("#pd-list").setAttribute("aria-pressed", String(cards.classList.contains("pd-list")));
    filters(sidebar, base.map(x => x.e));
    filters(drawer, base.map(x => x.e));
    const selected = find("#pd-selected");
    const chips = [
      area && ["area", areas.find(x => x.key === area)?.label || area],
      task && ["task", tasks.find(x => x.key === task)?.label || task],
      variant && ["variant",variant], platform && ["platform",platform], level && ["level",level],
    ].filter((x): x is string[] => Boolean(x));
    selected.hidden = !chips.length;
    selected.innerHTML = chips.map(([key,label]) => `<button type="button" data-remove="${key}">${esc(label)} ×</button>`).join("") +
      (chips.length ? `<button type="button" data-remove="all">${t("清除全部","Clear all")}</button>` : "");
    const nav = find("#pd-pagination");
    nav.hidden = pagination.pages <= 1;
    const button = (n: number, label: string, disabled: boolean, current = false) =>
      `<button type="button" data-page="${n}" ${disabled ? "disabled" : ""} ${current ? 'aria-current="page"' : ""}>${label}</button>`;
    nav.innerHTML = button(page - 1,t("上一页","Previous"),page === 1) +
      pagination.numbers.map((n,i) => (i && n > pagination.numbers[i-1]+1 ? "<span>…</span>" : "") + button(n,String(n),false,n === page)).join("") +
      button(page + 1,t("下一页","Next"),page === pagination.pages);
    writeUrl();
  }

  function reset() {
    search.value = ""; area = task = variant = platform = level = ""; view = "all";
    render(true);
  }

  search.addEventListener("input", e => { if (!(e as InputEvent).isComposing) render(true); });
  search.addEventListener("compositionend", () => render(true));
  clear.onclick = () => { search.value = ""; render(true); search.focus(); };
  find<HTMLFormElement>(".pd-search").onsubmit = e => { e.preventDefault(); render(true); };
  size.onchange = sort.onchange = () => render(true);
  find("#pd-grid").onclick = () => { cards.classList.remove("pd-list"); render(); };
  find("#pd-list").onclick = () => { cards.classList.add("pd-list"); render(); };
  find("#pd-filter-open").onclick = () => dialog.showModal();
  find("#pd-done").onclick = () => dialog.close();
  find("#pd-reset").onclick = reset;
  find("#pd-clear-recent").onclick = () => {
    recent.clear();
    persist("prompts.recent", recent);
    render(true);
  };

  root.addEventListener("click", event => {
    const target = (event.target as Element).closest<HTMLElement>("button,a[data-open]");
    if (!target) return;
    const d = target.dataset;
    if (d.query !== undefined) {
      area = task = variant = platform = level = ""; view = "all"; search.value = d.query; render(true);
    } else if (d.view) {
      view = d.view; task = ""; render(true);
    } else if (d.task) {
      task = task === d.task ? "" : d.task; render(true);
    } else if (d.facet) {
      if (d.facet === "area") area = d.value || "";
      if (d.facet === "variant") variant = d.value || "";
      if (d.facet === "platform") platform = d.value || "";
      if (d.facet === "level") level = "";
      render(true);
      const container = dialog.open ? drawer : sidebar;
      const replacement = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find(b => b.dataset.facet === d.facet && b.dataset.value === d.value);
      replacement?.focus({ preventScroll: true });
    } else if (d.remove) {
      if (d.remove === "all") area = task = variant = platform = level = "";
      if (d.remove === "area") area = "";
      if (d.remove === "task") task = "";
      if (d.remove === "variant") variant = "";
      if (d.remove === "platform") platform = "";
      if (d.remove === "level") level = "";
      render(true);
    } else if (d.save) {
      if (!saved.delete(d.save)) saved.add(d.save);
      persist("prompts.saved", saved); render();
      Array.from(cards.querySelectorAll<HTMLButtonElement>("[data-save]")).find(b => b.dataset.save === d.save)?.focus({preventScroll:true});
    } else if (d.open) {
      recent.delete(d.open); recent.add(d.open);
      while (recent.size > 20) recent.delete(recent.values().next().value!);
      persist("prompts.recent", recent);
    } else if (d.page) {
      page = Number(d.page); render(); find("#pd-count").scrollIntoView({block:"start"});
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !dialog.open && !(e.target instanceof HTMLElement && (e.target.matches("input,textarea,select") || e.target.isContentEditable))) {
      e.preventDefault(); search.focus();
    }
  });
  window.addEventListener("popstate", () => { readUrl(); render(); });
  window.addEventListener("pageshow", e => { if (e.persisted) { saved = readSet("prompts.saved", available); recent = readSet("prompts.recent", available); readUrl(); render(); } });
  readUrl(); render();
}
