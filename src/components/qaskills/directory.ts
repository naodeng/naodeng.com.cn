import { syncDirectoryUrl, focusDirectoryResults } from "@/utils/directoryNavigation";
import { setupPreview } from "./preview";
import { readSet, persist } from "./storage";
import { DIRECTORY_TASKS } from "@/data/qaSkillTaskPaths";
import {
  indexSkill,
  skillRanker,
  skillPage,
  SKILL_PAGE_SIZES,
} from "@/utils/qaskillsFilter";

const root = document.querySelector<HTMLElement>("[data-qaskills-directory]")!;
const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
  root.querySelector<T>(selector)!;
const buttons = (selector: string) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>(selector));
const search = find<HTMLInputElement>("#qaskills-search");
const sort = find<HTMLSelectElement>("#sort");
const cards = find(".cards");
const size = find<HTMLSelectElement>("#page-size");
const pagination = find("#skill-pagination");
const previous = find<HTMLButtonElement>("#prev-page");
const nextPage = find<HTMLButtonElement>("#next-page");
let page = 1;
const drawer = find<HTMLDialogElement>("#filter-drawer");
const filters = find("aside");
const peek = find<HTMLDialogElement>("#peek");
const notice = find(".notice");
const openPreview = setupPreview(peek, notice.dataset.saved!);
const rail = find("#recommended-skills");
const shortcuts = buttons("[data-recommended-skill]");
const jumpPrev = find<HTMLButtonElement>("#jump-prev");
const jumpNext = find<HTMLButtonElement>("#jump-next");
const facets = buttons(
  "[data-filter],[data-secondary-filter],[data-lifecycle-filter],[data-evals-toggle]",
);
const tabs = buttons("[data-view]");
const tasks = buttons("[data-task]");

const entries = Array.from(
  cards.querySelectorAll<HTMLAnchorElement>("a.card"),
  (link) => {
    const {
      slug,
      title,
      alternate,
      intro,
      category,
      secondaryCategory,
      lifecycleStages,
      evals,
    } = link.dataset;
    const task = DIRECTORY_TASKS.find((t) => t.slug === slug);
    const item = link.closest("li")!;
    const index = indexSkill(
      [slug!, title!, alternate || ""],
      task?.aliases ?? [],
      intro!,
    );
    return {
      slug: slug!,
      title: title!,
      index,
      item,
      link,
      star: item.querySelector<HTMLButtonElement>(".star")!,
      preview: item.querySelector<HTMLButtonElement>(".preview")!,
      category,
      group: secondaryCategory,
      stages: lifecycleStages?.split(" ") ?? [],
      evals: evals === "true",
    };
  },
);
const available = new Set(entries.map((entry) => entry.slug));

let saved = readSet("qa.saved", available);
let recent = readSet("qa.recent", available);
let view: string, task: string, category: string, group: string, stage: string;
let evals: boolean, list: boolean;
function restore() {
  const params = new URLSearchParams(location.search);
  const option = (key: string, choices: HTMLButtonElement[], field: string) =>
    choices.find((button) => button.dataset[field] === params.get(key))?.dataset[
      field
    ] || "";
  view =
    location.hash === "#lifecycle-path"
      ? "stages"
      : option("view", tabs, "view") || "all";
  task = view === "tasks" ? option("task", tasks, "task") : "";
  category = option("category", facets, "filter") || "all";
  group = option("group", facets, "secondaryFilter");
  stage = option("stage", facets, "lifecycleFilter");
  evals = params.get("evals") === "1" && !!find("[data-evals-toggle]");
  list = params.get("layout") === "list";
  search.value = params.get("q") || "";
  sort.value = params.get("sort") === "name" ? "name" : "rank";
  size.value = params.get("size") || "";
  render(Number(params.get("page")), true);
}

function pressed(button: HTMLElement, value: boolean) {
  button.setAttribute("aria-pressed", String(value));
  button.classList.toggle("is-active", value);
}

function render(requestedPage = 1, replace = false) {
  const rankOption = sort.options[0];
  rankOption.text = view === "recent" ? rankOption.dataset.recent! : rankOption.dataset.default!;
  find("#clear-recent").hidden = view !== "recent" || !recent.size;
  const rank = skillRanker(search.value);
  const matchesQuery = entries
    .map((entry) => ({ ...entry, score: rank(entry.index) }))
    .filter((entry) => entry.score >= 0);
  const pool = matchesQuery.filter(
    (entry) =>
      (!task || entry.slug === task) &&
      (view !== "saved" || saved.has(entry.slug)) &&
      (view !== "recent" || recent.has(entry.slug)),
  );
  const matches = (
    entry: (typeof entries)[number],
    selectedCategory = category,
    selectedGroup = group,
    selectedStage = stage,
    evalsOnly = evals,
  ) =>
    (selectedCategory === "all" || entry.category === selectedCategory) &&
    (!selectedGroup || entry.group === selectedGroup) &&
    (!selectedStage || entry.stages.includes(selectedStage)) &&
    (!evalsOnly || entry.evals);
  const historyOrder = [...recent].reverse();
  const matched = pool
    .filter((entry) => matches(entry))
    .sort((a, b) => {
      if (sort.value === "name")
        return a.title.localeCompare(b.title, document.documentElement.lang);
      if (view === "recent")
        return historyOrder.indexOf(a.slug) - historyOrder.indexOf(b.slug);
      return b.score - a.score;
    });
  const {
    page: current,
    limit,
    pages,
    start,
    end,
    numbers,
  } = skillPage(matched.length, requestedPage, Number(size.value));
  page = current;
  size.value = String(limit);
  pagination.hidden = pages === 1;
  find(".jump").hidden = pagination.hidden;
  jumpPrev.disabled = previous.disabled = page === 1;
  jumpNext.disabled = nextPage.disabled = page === pages;
  find("#page-indicator").textContent = page + " / " + pages;
  const links = find("#page-numbers");
  links.replaceChildren();
  for (const [i, n] of numbers.entries()) {
    if (i && n > numbers[i - 1] + 1) links.append("…");
    const button = document.createElement("button");
    button.textContent = String(n);
    if (n === page) button.setAttribute("aria-current", "page");
    button.onclick = () => turnPage(n);
    links.append(button);
  }
  const shown = new Set(matched.slice(start, end).map((entry) => entry.slug));
  for (const entry of entries) {
    entry.item.hidden = !shown.has(entry.slug);
    const selected = saved.has(entry.slug);
    if (entry.star.getAttribute("aria-pressed") === String(selected)) continue;
    pressed(entry.star, selected);
    entry.star.setAttribute(
      "aria-label",
      (selected ? root.dataset.unsave : root.dataset.save) + " " + entry.title,
    );
  }
  // 保持 DOM 顺序与视觉、Tab 键顺序一致。
  let position = cards.firstElementChild;
  for (const { item } of matched) {
    if (item !== position) cards.insertBefore(item, position);
    position = item.nextElementSibling;
  }
  const active = find("#qaskills-active-filters");
  active.replaceChildren();
  for (const button of facets) {
    const { filter, secondaryFilter, lifecycleFilter, parentCategory } =
      button.dataset;
    // 计数预览点击后的集合。切换大类会同时解除二级分组。
    let selected: boolean;
    let count: number;
    if (filter) {
      selected = filter === category;
      count = pool.filter((entry) => matches(entry, filter, "")).length;
    } else if (secondaryFilter) {
      selected = secondaryFilter === group;
      count = pool.filter((entry) =>
        matches(entry, category, secondaryFilter),
      ).length;
    } else if (lifecycleFilter) {
      selected = lifecycleFilter === stage;
      count = pool.filter((entry) =>
        matches(entry, category, group, lifecycleFilter),
      ).length;
    } else {
      selected = evals;
      count = pool.filter((entry) =>
        matches(entry, category, group, stage, true),
      ).length;
    }
    pressed(button, selected);
    button.lastElementChild!.textContent = String(count);
    button.hidden =
      !!parentCategory &&
      category !== "all" &&
      !parentCategory.split(" ").includes(category);
    button.disabled =
      !!(lifecycleFilter || secondaryFilter) && !selected && !count;
    if (selected && filter !== "all") {
      const chip = document.createElement("button");
      chip.textContent = button.firstElementChild!.textContent + " ×";
      chip.setAttribute(
        "aria-label",
        active.dataset.removeLabel +
          " " +
          button.firstElementChild!.textContent,
      );
      chip.onclick = () =>
        (filter
          ? find<HTMLButtonElement>('[data-filter="all"]')
          : button
        ).click();
      active.append(chip);
    }
  }
  root.querySelectorAll<HTMLElement>("[data-secondary-group]").forEach((el) => {
    el.hidden = !el.querySelector("[data-secondary-filter]:not([hidden])");
  });
  const results = find("#qaskills-results");
  const unit =
    matched.length === 1 ? results.dataset.singular : results.dataset.label;
  const range = pages > 1 ? " · " + (start + 1) + "–" + end : "";
  results.textContent = matched.length + " " + unit + range;
  find("#show-results span").textContent = String(matched.length);
  find("#saved-count").textContent = String(saved.size);
  tabs.forEach((button) => pressed(button, button.dataset.view === view));
  tasks.forEach((button) => pressed(button, button.dataset.task === task));
  buttons("[data-stage-choice]").forEach((button) =>
    pressed(button, button.dataset.stageChoice === stage),
  );
  root
    .querySelectorAll<HTMLElement>("[data-output]")
    .forEach((el) => (el.hidden = el.dataset.output !== task));
  find("#task-guide").hidden = view !== "tasks";
  find("#lifecycle-path").hidden = view !== "stages";
  const filtered = !!(search.value || active.childElementCount || task);
  find("#qaskills-clear").hidden = !filtered;
  const shortcut = shortcuts.find(b => b.textContent!.trim() === search.value);
  shortcuts.forEach(b => pressed(b, b === shortcut));
  rail.hidden = view !== "all" || (!!search.value && !shortcut);
  find("#open-filters").classList.toggle("has-filter", !!active.childElementCount);
  find("#qaskills-empty").hidden = !!matched.length;
  const expand = find("#expand-search");
  expand.hidden =
    !search.value.trim() || !matchesQuery.length || !!matched.length;
  find("#expand-search span").textContent = String(matchesQuery.length);
  find("#no-saved").hidden = view !== "saved" || !!saved.size;
  find("#no-recent").hidden = view !== "recent" || !!recent.size;
  find("#no-results").hidden =
    !find("#no-saved").hidden || !find("#no-recent").hidden;
  cards.classList.toggle("list", list);
  pressed(find("#list-toggle"), list);
  pressed(find("#grid-toggle"), !list);

  const state = {
    page: page > 1 ? String(page) : "",
    size: limit === SKILL_PAGE_SIZES[0] ? "" : size.value,
    q: search.value,
    view: view === "all" ? "" : view,
    task,
    category: category === "all" ? "" : category,
    group,
    stage,
    evals: evals ? "1" : "",
    layout: list ? "list" : "",
    sort: sort.value === "name" ? "name" : "",
  };
  syncDirectoryUrl(state, replace, view !== "stages" && location.hash === "#lifecycle-path" ? "" : location.hash);
}

function resetFilters() {
  category = "all";
  group = stage = "";
  evals = false;
}
function changeView(next: string, selectedStage = "") {
  resetFilters();
  task = search.value = "";
  view = next;
  stage = selectedStage;
  render();
}
tabs.forEach(
  (button) => (button.onclick = () => {
    changeView(button.dataset.view!);
    button.scrollIntoView({ block: "nearest", inline: "nearest" });
  }),
);
tasks.forEach(
  (button) =>
    (button.onclick = () => {
      resetFilters();
      search.value = "";
      task = task === button.dataset.task ? "" : button.dataset.task!;
      render();
    }),
);
shortcuts.forEach(
  (button) =>
    (button.onclick = () => {
      search.value = button.textContent!.trim();
      render();
    }),
);
buttons("[data-stage-choice]").forEach(
  (button) =>
    (button.onclick = () => {
      const selected = stage === button.dataset.stageChoice;
      changeView("all", selected ? "" : button.dataset.stageChoice);
    }),
);
facets.forEach(
  (button) =>
    (button.onclick = () => {
      const { filter, secondaryFilter, lifecycleFilter } = button.dataset;
      if (filter) {
        category = filter;
        group = "";
      } else if (secondaryFilter)
        group = group === secondaryFilter ? "" : secondaryFilter;
      else if (lifecycleFilter)
        stage = stage === lifecycleFilter ? "" : lifecycleFilter;
      else evals = !evals;
      render();
    }),
);
let noticeTimer: number;
for (const { star, slug, preview, link } of entries) {
  preview.onclick = () => openPreview(preview, link, star);
  star.onclick = () => {
    if (!saved.delete(slug)) saved.add(slug);
    persist("qa.saved", saved);
    render(page, true);
    if (peek.open) return;
    if (star.closest("li")!.hidden) find(".toolbar").focus({ preventScroll: true });
    notice.textContent = saved.has(slug) ? notice.dataset.saved! : notice.dataset.removed!;
    notice.classList.add("show");
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => notice.classList.remove("show"), 1500);
  };
}
root.addEventListener("click", (event) => {
  const link = (event.target as Element).closest("a");
  if (!link) return;
  const slug = link.pathname.split("/").filter(Boolean).at(-1)!;
  if (!available.has(slug)) return;
  recent.delete(slug);
  recent.add(slug);
  persist("qa.recent", recent);
});
find("#expand-search").onclick = () => {
  resetFilters();
  view = "all";
  task = "";
  render();
  search.focus();
};
find("#browse-tasks").onclick = () => changeView("tasks");
find("#grid-toggle").onclick = () => {
  list = false;
  render(page);
};
find("#list-toggle").onclick = () => {
  list = true;
  render(page);
};
find("#qaskills-clear").onclick = () => {
  changeView(view);
  search.focus();
};
function turnPage(target: number) {
  render(target);
  focusDirectoryResults(find(".toolbar"));
}
jumpPrev.onclick = previous.onclick = () => turnPage(page - 1);
jumpNext.onclick = nextPage.onclick = () => turnPage(page + 1);
size.onchange = sort.onchange = () => render();
search.oninput = () => {
  task = "";
  if (view === "tasks" || view === "stages") view = "all";
  // 从长列表中途使用吸顶搜索时，让首个匹配项回到视口。
  if (find(".toolbar").getBoundingClientRect().top < 0)
    window.scrollTo({ top: 0, behavior: "instant" });
  render(1, true);
};
document.addEventListener("keydown", (event) => {
  if (
    peek.open ||
    drawer.open ||
    event.isComposing ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return;
  if (
    event.key === "/" &&
    !(event.target as HTMLElement).closest(
      "input,textarea,select,[contenteditable]",
    )
  ) {
    event.preventDefault();
    search.focus();
    search.select();
  }
  if (event.target === search && event.key === "Enter") {
    cards.querySelector<HTMLAnchorElement>("li:not([hidden]) a")?.click();
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    const focused = event.target as HTMLElement;
    if (focused !== search && !focused.matches("a.card")) return;
    const links = Array.from(
      cards.querySelectorAll<HTMLAnchorElement>("li:not([hidden]) a"),
    );
    const index = links.findIndex((link) => link === focused);
    event.preventDefault();
    const next = index + (event.key === "ArrowDown" ? 1 : -1);
    if (next < 0) search.focus();
    else links[next]?.focus();
  }
  if (event.key === "Escape" && cards.contains(event.target as Node))
    search.focus();
});

find("#open-filters").onclick = () => {
  find("#filter-body").append(filters);
  drawer.showModal();
};
drawer.onclose = () => find("#filter-home").append(filters);
find("#show-results").onclick = () => drawer.close();
find("#reset-filters").onclick = () => {
  resetFilters();
  render();
};
matchMedia("(min-width: 801px)").onchange = (event) => {
  if (event.matches) drawer.close();
};
find("#clear-recent").onclick = () => {
  recent.clear();
  persist("qa.recent", recent);
  render(1, true);
};
find("#browse-all").onclick = () => changeView("all");
// 搜索栏直接跟随目录吸顶，背景只覆盖标题、搜索和当前可见的快捷入口。
const heading = find(".heading");
const bar = find(".search");
const resize = new ResizeObserver(() => {
  const style = getComputedStyle(bar);
  const height = heading.offsetHeight + parseFloat(style.marginTop) + bar.offsetHeight +
    (rail.hidden ? 0 : parseFloat(style.marginBottom) + rail.offsetHeight);
  root.style.setProperty("--hero", height + 12 + "px");
});
[heading, bar, rail].forEach(element => resize.observe(element));
function scrollState() {
  root.classList.toggle("raised", window.scrollY > heading.offsetHeight + 24);
}
document.getElementById("scroll-to-top")?.addEventListener("click", () => {
  search.focus({ preventScroll: true });
});
window.addEventListener("scroll", scrollState, { passive: true });
scrollState();
restore();
window.addEventListener("popstate", restore);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    saved = readSet("qa.saved", available);
    recent = readSet("qa.recent", available);
    restore();
  }
});
