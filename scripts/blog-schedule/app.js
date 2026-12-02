const state = { today: "", month: "", selected: "", articles: [], query: "", scope: "pending" };
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const variants = (article) => Object.values(article.variants).filter(Boolean);
const hasDate = (article, date) => variants(article).some((item) => item.date === date);
const isPending = (article) => variants(article).some((item) => item.draft || item.date > state.today);
const pad = (number) => String(number).padStart(2, "0");
const dayOfWeek = (date) => new Date(`${date}T00:00:00.000Z`).getUTCDay();

function dateLabel(date) {
  const [year, month, day] = date.split("-").map(Number);
  return `${year} 年 ${month} 月 ${day} 日 · 周${["日", "一", "二", "三", "四", "五", "六"][dayOfWeek(date)]}`;
}

function matches() {
  const query = state.query.trim().toLocaleLowerCase();
  return state.articles.filter((article) =>
    (state.scope === "all" || isPending(article)) &&
    (!query || [article.id, ...variants(article).map((item) => item.title)].some((text) => text.toLocaleLowerCase().includes(query))),
  );
}

function selectFirstMatch() {
  if (!state.query.trim()) return;
  const articles = matches();
  if (!articles.length || articles.some((article) => hasDate(article, state.selected))) return;
  const first = articles.flatMap(variants).map((item) => item.date).sort()[0];
  state.selected = first;
  state.month = first.slice(0, 7);
}

function renderStats() {
  const drafts = state.articles.filter((article) => variants(article).some((item) => item.draft));
  const due = drafts.filter((article) => variants(article).some((item) => item.draft && item.date <= state.today));
  const dates = new Set(state.articles.filter(isPending).flatMap(variants).map((item) => item.date));
  $("#stats").innerHTML = `<div class="stat"><span class="stat-label">草稿文章</span><strong>${drafts.length}<small>篇双语或单语文章</small></strong></div>
    <div class="stat"><span class="stat-label">到期草稿</span><strong>${due.length}<small>今天及之前</small></strong></div>
    <div class="stat"><span class="stat-label">已有排期日期</span><strong>${dates.size}<small>个日期</small></strong></div>`;
}

function renderCalendar(articles) {
  const [year, month] = state.month.split("-").map(Number);
  const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  $("#month-label").textContent = `${year} 年 ${month} 月`;
  let html = ["一", "二", "三", "四", "五", "六", "日"].map((day) => `<div class="weekday">${day}</div>`).join("");
  for (let i = 0; i < firstWeekday; i++) html += '<span class="calendar-cell outside" aria-hidden="true"></span>';
  for (let day = 1; day <= days; day++) {
    const date = `${year}-${pad(month)}-${pad(day)}`;
    const count = articles.filter((article) => hasDate(article, date)).length;
    const active = state.selected === date;
    html += `<button type="button" class="calendar-cell${active ? " active" : ""}" data-date="${date}" aria-pressed="${active}" aria-label="${year}年${month}月${day}日，${count}篇文章${date === state.today ? "，今天" : ""}"><span class="${date === state.today ? "calendar-today" : ""}">${day}</span>${count ? `<span class="calendar-count">${count} 篇</span>` : ""}</button>`;
  }
  $("#calendar-grid").innerHTML = html;
}

function scheduleWarnings(date, excludeId) {
  if (!date) return [];
  const count = state.articles.filter((article) => article.id !== excludeId && hasDate(article, date)).length + (excludeId ? 1 : 0);
  const warnings = [];
  if ([0, 6].includes(dayOfWeek(date))) warnings.push("这一天是周末。");
  if (count > 2) warnings.push(`这一天共有 ${count} 篇文章（含其他文章）。`);
  return warnings;
}

function renderArticle(article, index) {
  const zh = article.variants["zh-cn"];
  const en = article.variants.en;
  const items = variants(article);
  const date = items.every((item) => item.date === items[0].date) ? items[0].date : "";
  const draft = items.every((item) => item.draft === items[0].draft) ? String(items[0].draft) : "";
  const title = zh?.title ?? en.title;
  const issueNames = {
    "missing-en": "缺少英文版本",
    "missing-zh-cn": "缺少中文版本",
    "date-mismatch": "日期不一致",
    "draft-mismatch": "草稿状态不一致",
  };
  const detail = (label, item) => item ? `${label}：${item.date} / ${item.draft ? "草稿" : "非草稿"}` : `${label}：缺失`;
  const issues = article.issues.length
    ? `<p class="issues">${article.issues.map((issue) => issueNames[issue]).join(" · ")}</p><p class="variants">${detail("中", zh)} · ${detail("英", en)}</p>`
    : "";
  const status = draft === "" ? "状态不一致" : draft === "true" ? "草稿" : "非草稿";
  return `<article class="article"><h4 class="article-title">${escapeHtml(title)}</h4>
    ${zh && en ? `<p class="article-en" lang="en">${escapeHtml(en.title)}</p>` : ""}
    <p class="article-status${draft === "false" ? " ready" : ""}">${status}</p>${issues}
    <form class="controls" data-article-id="${escapeHtml(article.id)}" data-original-date="${date}" data-original-draft="${draft}">
      <div class="control"><label for="date-${index}">计划日期</label><input id="date-${index}" name="date" type="date" value="${date}" aria-label="${escapeHtml(title)}的计划日期"></div>
      <div class="control"><label for="draft-${index}">草稿状态</label><select id="draft-${index}" name="draft" aria-label="${escapeHtml(title)}的草稿状态">
        ${draft === "" ? '<option value="" selected>不一致（不修改）</option>' : ""}
        <option value="true"${draft === "true" ? " selected" : ""}>草稿</option><option value="false"${draft === "false" ? " selected" : ""}>非草稿</option></select></div>
      <button type="submit">保存</button><p class="warning edit-warning" hidden></p>
    </form></article>`;
}

function renderDay(articles) {
  const onDay = articles.filter((article) => hasDate(article, state.selected));
  $("#day-label").textContent = dateLabel(state.selected);
  $("#day-summary").textContent = `共 ${onDay.length} 篇文章`;
  const warning = scheduleWarnings(state.selected).join(" ");
  $("#day-warning").textContent = warning;
  $("#day-warning").hidden = !warning;
  $("#day-items").innerHTML = onDay.map(renderArticle).join("");
  const empty = $("#empty");
  empty.hidden = onDay.length > 0;
  empty.textContent = state.query.trim() && articles.length === 0 ? "没有找到匹配的文章。" : "这一天没有排期文章。";
}

function render() {
  const articles = matches();
  renderStats();
  renderCalendar(articles);
  renderDay(articles);
}

function showFeedback(message) {
  const feedback = $("#feedback");
  feedback.textContent = message;
  clearTimeout(showFeedback.timer);
  showFeedback.timer = setTimeout(() => { feedback.textContent = ""; }, 5000);
}

async function refresh() {
  const response = await fetch("/api/articles");
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "无法读取博客文件。");
  state.today = data.today;
  state.articles = data.articles;
  if (!state.selected) {
    state.selected = state.today;
    state.month = state.today.slice(0, 7);
  }
  $("#load-error").hidden = true;
}

function moveMonth(offset) {
  const [year, month] = state.month.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + offset, 1));
  state.month = `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}`;
  state.selected = `${state.month}-01`;
  render();
}

$("#search").addEventListener("input", (event) => {
  state.query = event.target.value;
  selectFirstMatch();
  render();
});
$("#scope").addEventListener("change", (event) => {
  state.scope = event.target.value;
  selectFirstMatch();
  render();
});
$("#previous-month").addEventListener("click", () => moveMonth(-1));
$("#next-month").addEventListener("click", () => moveMonth(1));
$("#today").addEventListener("click", () => {
  state.selected = state.today;
  state.month = state.today.slice(0, 7);
  render();
});
$("#calendar-grid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-date]");
  if (!button) return;
  state.selected = button.dataset.date;
  render();
});
$("#day-items").addEventListener("input", (event) => {
  if (event.target.name !== "date") return;
  const form = event.target.form;
  const warning = form.querySelector(".edit-warning");
  warning.textContent = scheduleWarnings(event.target.value, form.dataset.articleId).join(" ");
  warning.hidden = !warning.textContent;
});
$("#day-items").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const changes = {};
  if (form.elements.date.value && form.elements.date.value !== form.dataset.originalDate) changes.date = form.elements.date.value;
  if (form.elements.draft.value && form.elements.draft.value !== form.dataset.originalDraft) changes.draft = form.elements.draft.value === "true";
  if (!Object.keys(changes).length) {
    showFeedback("没有需要保存的修改。");
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const response = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: form.dataset.articleId, ...changes }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "保存失败。");
    if (changes.date) {
      state.selected = changes.date;
      state.month = changes.date.slice(0, 7);
    }
    await refresh();
    const updated = state.articles.find((article) => article.id === form.dataset.articleId);
    if (state.scope === "pending" && updated && !isPending(updated)) {
      state.scope = "all";
      $("#scope").value = "all";
    }
    render();
    showFeedback("已保存到本地文件，请在 Git diff 中查看修改。");
  } catch (error) {
    button.disabled = false;
    showFeedback(error.message);
  }
});

refresh().then(render).catch((error) => {
  $("#load-error").textContent = `无法读取排期：${error.message}`;
  $("#load-error").hidden = false;
});
