import { promptPaginationHtml, promptPagePath, promptCardHtml, indexPrompt, promptRanker, promptLabels, escapePromptHtml, type PromptDirectoryEntry } from "@/utils/promptDirectory";
import { syncDirectoryUrl, focusDirectoryResults } from "@/utils/directoryNavigation";
import { skillPage } from "@/utils/qaskillsFilter";
import { readSet, persist } from "@/components/qaskills/storage";

type Option = { key: string; label: string };
type CompactEntry = Pick<PromptDirectoryEntry, "id" | "title" | "alternate" | "areaKey" | "taskKey" | "variant" | "complexity" | "platform"> & { description: string; category: string };
type DirectoryData = { entries: CompactEntry[]; areas: Option[]; tasks: (Option & Pick<PromptDirectoryEntry, "inputs" | "outputs" | "aliases">)[]; lang: "zh-cn" | "en" };
const root = document.querySelector<HTMLElement>("[data-prompt-directory]");
if (root) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const { entries: compact, areas, tasks, lang } = JSON.parse(find("#pd-data").textContent || "{}") as DirectoryData;
  const zh = lang === "zh-cn";
  const t = (cn: string, en: string) => zh ? cn : en;
  const labels = promptLabels(zh);
  const entries = compact.map((item, order) => {
    const areaLabel = areas.find(a => a.key === item.areaKey)!.label;
    const { label: taskLabel, aliases, inputs, outputs } = tasks.find(t => t.key === item.taskKey)!;
    const searchText = [item.description, item.category, areaLabel, taskLabel, item.variant, item.platform, ...inputs, ...outputs].join(" ");
    const entry = { ...item, slug: item.id, order, areaLabel, taskLabel, inputs, outputs, aliases, searchText };
    return { ...entry, index: indexPrompt(entry) };
  });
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
    view = location.hash === "#workflows-heading" ? "flows" : ["all","tasks","flows","saved","recent"].includes(p.get("view") || "") ? p.get("view")! : "all";
    size.value = ["12","24","48"].includes(p.get("size") || "") ? p.get("size")! : "12";
    sort.value = p.get("sort") === "name" ? "name" : "rank";
    cards.classList.toggle("pd-list", p.get("layout") === "list");
    page = Number(p.get("page") || location.pathname.match(/\/page\/(\d+)\/?$/)?.[1] || 1);
  }

  function writeUrl(replace: boolean) {
    const legacy = /\/prompts\/all\/?$/.test(location.pathname);
    const useLinks = !legacy && !search.value.trim() && !area && !task && !variant && !platform && !level &&
      view === "all" && size.value === "12" && sort.value === "rank";
    syncDirectoryUrl({
      q: search.value.trim(), area, task, variant, platform, level,
      view: view === "all" ? "" : view, size: size.value === "12" ? "" : size.value,
      sort: sort.value === "rank" ? "" : sort.value,
      layout: cards.classList.contains("pd-list") ? "list" : "", page: useLinks || page === 1 ? "" : String(page),
    }, replace, view !== "flows" && location.hash === "#workflows-heading" ? "" : location.hash,
      legacy ? undefined : promptPagePath(lang, useLinks ? page : 1));
    return useLinks;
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
      options("variant",variant,t("全部版本","All variants")) +
      `<h3>${t("适用平台","Platform")}</h3>` + options("platform",platform,t("全部平台","All platforms")) +
      `<h3>${t("难度","Level")}</h3>` + options("level",level,t("全部难度","All levels")) + "</details>";
  }

  function options(key: "variant" | "platform" | "level", current: string, all: string) {
    const values = new Set<string | undefined>(entries.map(e => key === "level" ? e.complexity : e[key]));
    return facet(key, "", all, !current) + Object.keys(labels).filter(value => values.has(value) || value === current)
      .map(value => facet(key,value,labels[value],current === value)).join("");
  }

  function render(resetPage = false, replace = false) {
    if (resetPage) page = 1;
    const rank = promptRanker(search.value);
    const scores = entries.map(e => ({ e, score: rank(e.index) }));
    // 完整英文名称按短语检索，其余组合词跨字段匹配。切换领域不改变候选集合。
    const exactPhrase = /^[a-z0-9]+(?:\s+[a-z0-9]+)+$/i.test(search.value.trim()) && scores.some(x => x.score === 5);
    const base = scores.filter(({e,score}) => score >= (exactPhrase ? 4 : 0) && (!task || e.taskKey === task) &&
      (!variant || e.variant === variant) && (!platform || e.platform === platform) &&
      (!level || e.complexity === level) && (view !== "saved" || saved.has(e.id)) &&
      (view !== "recent" || recent.has(e.id)));
    const rows = base.filter(({e}) => !area || e.areaKey === area);
    const recency = [...recent].reverse();
    sort.options[0].text = view === "recent" ? t("最近浏览","Latest") : t("推荐排序","Top picks");
    rows.sort((a,b) => sort.value === "name" ? a.e.title.localeCompare(b.e.title, lang) :
      view === "recent" ? recency.indexOf(a.e.id) - recency.indexOf(b.e.id) :
      b.score - a.score); // 稳定排序保留服务端推荐顺序。
    const pagination = skillPage(rows.length, page, Number(size.value));
    page = pagination.page;
    cards.innerHTML = rows.slice(pagination.start, pagination.end).map(({e}) => promptCardHtml(e, lang, saved.has(e.id))).join("");
    find("#pd-count").textContent = `${rows.length} ${t("个提示词",rows.length === 1 ? "prompt" : "prompts")}` +
      (rows.length ? ` · ${pagination.start + 1}–${pagination.end}` : "");
    find("#pd-empty").hidden = rows.length > 0;
    const emptySaved = view === "saved" && !saved.size;
    const emptyRecent = view === "recent" && !recent.size;
    find("#pd-empty p").textContent = emptySaved ? t("点击提示词旁的星标，即可收藏到此浏览器。","Use the star on a prompt to save it in this browser.") :
      emptyRecent ? t("打开过的提示词会显示在这里。","Prompts you open will appear here.") :
      t("没有匹配的提示词，请调整搜索或筛选条件。","No matching prompts. Try changing your search or filters.");
    find("#pd-reset").textContent = emptySaved || emptyRecent ? t("浏览全部提示词","Browse all prompts") : t("清除筛选","Clear filters");
    find(".pd-layout").hidden = view === "flows";
    find("#pd-done").textContent = t("查看结果","Show results") + " · " + rows.length;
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
      variant && ["variant",labels[variant]], platform && ["platform",labels[platform]], level && ["level",labels[level]],
    ].filter((x): x is string[] => Boolean(x));
    selected.hidden = !chips.length;
    selected.innerHTML = chips.map(([key,label]) => `<button type="button" data-remove="${key}">${esc(label)} ×</button>`).join("") +
      (chips.length ? `<button type="button" data-remove="all">${t("清除全部","Clear all")}</button>` : "");
    const nav = find("#pd-pagination");
    nav.hidden = pagination.pages <= 1;
    const useLinks = writeUrl(replace);
    nav.innerHTML = promptPaginationHtml(pagination, lang, useLinks, location.search + "#pd-results");
  }

  function clearFilters() {
    area = task = variant = platform = level = "";
  }
  function reset() {
    clearFilters();
    search.value = "";
    view = "all";
    render(true);
  }
  function updateSearch(replace = true) {
    if (view === "flows") view = "all";
    if (find(".pd-toolbar").getBoundingClientRect().top < 0) window.scrollTo({top:0,behavior:"instant"});
    render(true, replace);
  }
  search.addEventListener("input", e => { if (!(e as InputEvent).isComposing) updateSearch(); });
  search.addEventListener("compositionend", () => updateSearch());
  clear.onclick = () => { search.value = ""; updateSearch(false); search.focus(); };
  find<HTMLFormElement>(".pd-search").onsubmit = e => { e.preventDefault(); updateSearch(); };
  find("#pd-clear-filters").onclick = () => { clearFilters(); render(true); };
  matchMedia("(min-width: 801px)").onchange = e => { if (e.matches) dialog.close(); };
  size.onchange = sort.onchange = () => render(true);
  find("#pd-grid").onclick = () => { cards.classList.remove("pd-list"); render(); };
  find("#pd-list").onclick = () => { cards.classList.add("pd-list"); render(); };
  find("#pd-filter-open").onclick = () => dialog.showModal();
  find("#pd-done").onclick = () => dialog.close();
  find("#pd-reset").onclick = reset;
  find("#pd-clear-recent").onclick = () => {
    recent.clear();
    persist("prompts.recent", recent);
    render(true, true);
  };

  root.addEventListener("click", event => {
    const target = (event.target as Element).closest<HTMLElement>("button,a[data-open]");
    if (!target) return;
    const d = target.dataset;
    if (d.query !== undefined) {
      search.value = d.query; updateSearch(false); search.focus({ preventScroll: true });
    } else if (d.view) {
      view = d.view; task = ""; render(true);
    } else if (d.task) {
      task = task === d.task ? "" : d.task; render(true);
    } else if (d.facet) {
      if (d.facet === "area") area = d.value || "";
      if (d.facet === "variant") variant = d.value || "";
      if (d.facet === "platform") platform = d.value || "";
      if (d.facet === "level") level = d.value || "";
      render(true);
      const container = dialog.open ? drawer : sidebar;
      const replacement = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find(b => b.dataset.facet === d.facet && b.dataset.value === d.value);
      replacement?.focus({ preventScroll: true });
    } else if (d.remove) {
      if (d.remove === "all") clearFilters();
      if (d.remove === "area") area = "";
      if (d.remove === "task") task = "";
      if (d.remove === "variant") variant = "";
      if (d.remove === "platform") platform = "";
      if (d.remove === "level") level = "";
      render(true);
    } else if (d.save) {
      if (!saved.delete(d.save)) saved.add(d.save);
      persist("prompts.saved", saved); render(false, true);
      Array.from(cards.querySelectorAll<HTMLButtonElement>("[data-save]")).find(b => b.dataset.save === d.save)?.focus({preventScroll:true});
    } else if (d.open) {
      recent.delete(d.open); recent.add(d.open);
      while (recent.size > 20) recent.delete(recent.values().next().value!);
      persist("prompts.recent", recent);
    } else if (d.page) {
      page = Number(d.page); render(); focusDirectoryResults(find(".pd-toolbar"));
    }
  });
  document.addEventListener("keydown", e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (dialog.open) return;
    if (e.key === "/" && !(e.target instanceof HTMLElement && (e.target.matches("input,textarea,select") || e.target.isContentEditable))) {
      e.preventDefault(); search.focus(); search.select();
    }
    if (view === "flows") return;
    if (e.key === "Escape" && cards.contains(e.target as Node)) search.focus();
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (e.target === search || (e.target as Element).matches("a[data-open]"))) {
      const links = Array.from(cards.querySelectorAll<HTMLAnchorElement>("a[data-open]"));
      const current = links.indexOf(e.target as HTMLAnchorElement);
      e.preventDefault();
      const next = current + (e.key === "ArrowDown" ? 1 : -1);
      if (next < 0) search.focus();
      else links[next]?.focus();
    }
  });
  window.addEventListener("popstate", () => { readUrl(); render(false, true); });
  window.addEventListener("pageshow", e => { if (e.persisted) { saved = readSet("prompts.saved", available); recent = readSet("prompts.recent", available); readUrl(); render(false, true); } });
  readUrl(); render(false, true);
  if (location.hash === "#pd-results") focusDirectoryResults(find(".pd-toolbar"));
}
