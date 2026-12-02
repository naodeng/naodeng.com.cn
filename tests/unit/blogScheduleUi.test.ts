// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const shell = `
  <input id="search"><select id="scope"><option value="pending">待处理</option><option value="all">全部</option></select>
  <button id="previous-month"></button><button id="next-month"></button><button id="today"></button>
  <div id="stats"></div><h2 id="month-label"></h2><div id="calendar-grid"></div>
  <h2 id="day-label"></h2><p id="day-summary"></p><p id="day-warning" hidden></p>
  <div id="day-items"></div><div id="empty" hidden></div><div id="load-error" hidden></div><div id="feedback"></div>`;

const version = (title: string, date: string, draft: boolean) => ({ title, date, draft });
const initialData = () => ({
  today: "2026-12-01",
  articles: [
    { id: "today.mdx", variants: { "zh-cn": version('<今日 & "草稿">', "2026-12-01", true), en: version("Today's draft", "2026-12-01", true) }, issues: [] },
    { id: "future.mdx", variants: { "zh-cn": version("未来排期", "2026-12-04", false), en: version("Future schedule", "2026-12-04", false) }, issues: [] },
    { id: "past.mdx", variants: { "zh-cn": version("已发布文章", "2026-11-30", false), en: version("Past article", "2026-11-30", false) }, issues: [] },
    { id: "english-only.mdx", variants: { "zh-cn": null, en: version("English only", "2026-12-06", true) }, issues: ["missing-zh-cn"] },
    { id: "mismatch.mdx", variants: { "zh-cn": version("状态不一致", "2026-12-05", true), en: version("State mismatch", "2026-12-08", false) }, issues: ["date-mismatch", "draft-mismatch"] },
    { id: "crowd-a.mdx", variants: { "zh-cn": version("同日文章 A", "2026-12-05", true), en: version("Same day A", "2026-12-05", true) }, issues: [] },
    { id: "crowd-b.mdx", variants: { "zh-cn": version("同日文章 B", "2026-12-05", true), en: version("Same day B", "2026-12-05", true) }, issues: [] },
  ],
});

let data: ReturnType<typeof initialData>;
let request: ReturnType<typeof vi.fn>;
let postMode: "success" | "error-with-message" | "error-without-message" | "network-error" = "success";
let loadOk = true;

function apiResponse(payload: unknown, ok = true) {
  return { ok, json: async () => payload };
}

function waitForRender() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function startPage(preserveLoadFailure = false) {
  document.body.innerHTML = shell;
  data = initialData();
  postMode = "success";
  if (!preserveLoadFailure) loadOk = true;
  request = vi.fn(async (_url: string, options?: RequestInit) => {
    if (options?.method === "POST") {
      if (postMode === "network-error") throw new Error("network down");
      if (postMode === "error-with-message") return apiResponse({ error: "保存失败示例" }, false);
      if (postMode === "error-without-message") return apiResponse({}, false);
      const changes = JSON.parse(String(options.body));
      const article = data.articles.find((item) => item.id === changes.id)!;
      for (const item of Object.values(article.variants).filter(Boolean) as Array<{ date: string; draft: boolean }>) {
        if (changes.date) item.date = changes.date;
        if (changes.draft !== undefined) item.draft = changes.draft;
      }
      return apiResponse({ article });
    }
    return apiResponse(loadOk ? data : { error: "读取失败示例" }, loadOk);
  });
  vi.stubGlobal("fetch", request);
  vi.resetModules();
  await import("../../scripts/blog-schedule/app.js");
  await waitForRender();
}

beforeEach(startPage);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("local blog schedule page", () => {
  it("renders safe bilingual titles, missing translations, mismatches, stats and due warnings", async () => {
    expect(document.querySelector("#stats")?.textContent).toContain("草稿文章");
    expect(document.querySelector("#stats")?.textContent).toContain("到期草稿");
    expect(document.querySelector("#month-label")?.textContent).toContain("2026 年 12 月");
    expect(document.querySelector(".article-title")?.innerHTML).toContain("&lt;今日 &amp; \"草稿\"&gt;");
    expect(document.querySelector("#day-items script")).toBeNull();

    const search = document.querySelector<HTMLInputElement>("#search")!;
    search.value = "English only";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelector("#day-items")?.textContent).toContain("缺少中文版本");
    expect(document.querySelector("#day-items")?.textContent).toContain("中：缺失");

    search.value = "状态不一致";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelector("#day-items")?.textContent).toContain("草稿状态不一致");
    expect(document.querySelector('select[name="draft"]')?.value).toBe("");
  });

  it("filters, searches, jumps to matches, navigates months and selects calendar dates", async () => {
    const search = document.querySelector<HTMLInputElement>("#search")!;
    search.value = "   ";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelectorAll("form[data-article-id='past.mdx']")).toHaveLength(0);

    document.querySelector<HTMLSelectElement>("#scope")!.value = "all";
    document.querySelector("#scope")!.dispatchEvent(new Event("change", { bubbles: true }));
    search.value = "past";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelector("#day-label")?.textContent).toContain("2026 年 11 月 30 日");
    expect(document.querySelectorAll("form[data-article-id='past.mdx']")).toHaveLength(1);

    const month = document.querySelector("#month-label")!.textContent;
    document.querySelector("#next-month")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.querySelector("#month-label")!.textContent).not.toBe(month);
    document.querySelector("#previous-month")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    document.querySelector("#today")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.querySelector("#day-label")!.textContent).toContain("2026 年 12 月 1 日");
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    const emptyArea = document.querySelector("#calendar-grid")!;
    emptyArea.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const dateButton = document.querySelector<HTMLButtonElement>('button[data-date="2026-12-04"]')!;
    dateButton.querySelector("span")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.querySelector("#day-items")?.textContent).toContain("未来排期");
    search.value = "no-such-article";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelector("#empty")?.textContent).toContain("没有找到匹配的文章");
  });

  it("shows weekend and crowded-date warnings without saving while editing", async () => {
    const selected = document.querySelector("#day-warning")!;
    document.querySelector<HTMLInputElement>("#search")!.value = "状态不一致";
    document.querySelector<HTMLInputElement>("#search")!.dispatchEvent(new Event("input", { bubbles: true }));
    expect(selected.textContent).toContain("篇文章");
    const date = document.querySelector<HTMLInputElement>('form[data-article-id="mismatch.mdx"] input[name="date"]')!;
    date.value = "2026-12-05";
    date.dispatchEvent(new Event("input", { bubbles: true }));
    expect(date.form?.querySelector(".edit-warning")?.textContent).toContain("周末");
    expect(date.form?.querySelector(".edit-warning")?.textContent).toContain("篇文章");
    date.value = "";
    date.dispatchEvent(new Event("input", { bubbles: true }));
    expect(date.form?.querySelector(".edit-warning")?.hidden).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
    document.querySelector<HTMLSelectElement>('select[name="draft"]')!.dispatchEvent(new Event("input", { bubbles: true }));
  });

  it("reports unchanged forms, saves edits, reloads data and restores non-drafts", async () => {
    document.querySelector<HTMLInputElement>("#search")!.value = "Today's draft";
    document.querySelector<HTMLInputElement>("#search")!.dispatchEvent(new Event("input", { bubbles: true }));
    const form = document.querySelector<HTMLFormElement>('form[data-article-id="today.mdx"]')!;
    vi.useFakeTimers();
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(document.querySelector("#feedback")?.textContent).toContain("没有需要保存");
    vi.advanceTimersByTime(5_000);
    expect(document.querySelector("#feedback")?.textContent).toBe("");
    vi.useRealTimers();

    form.elements.namedItem("draft")!.value = "false";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await waitForRender();
    await waitForRender();
    expect(request).toHaveBeenCalledTimes(3);
    expect(document.querySelector<HTMLSelectElement>("#scope")?.value).toBe("all");
    expect(document.querySelector("#feedback")?.textContent).toContain("已保存到本地文件");
    expect(document.querySelector("#day-items")?.textContent).toContain("非草稿");
  });

  it("saves a new future date while keeping an article in the pending scope", async () => {
    document.querySelector<HTMLInputElement>("#search")!.value = "Today's draft";
    document.querySelector<HTMLInputElement>("#search")!.dispatchEvent(new Event("input", { bubbles: true }));
    const form = document.querySelector<HTMLFormElement>('form[data-article-id="today.mdx"]')!;
    (form.elements.namedItem("date") as HTMLInputElement).value = "2026-12-03";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await waitForRender();
    await waitForRender();
    expect(document.querySelector("#day-label")?.textContent).toContain("2026 年 12 月 3 日");
    expect(document.querySelector<HTMLSelectElement>("#scope")?.value).toBe("pending");
    expect(document.querySelector("#feedback")?.textContent).toContain("已保存到本地文件");
  });

  it("surfaces API and network errors and restores the save button", async () => {
    document.querySelector<HTMLInputElement>("#search")!.value = "Today's draft";
    document.querySelector<HTMLInputElement>("#search")!.dispatchEvent(new Event("input", { bubbles: true }));
    const form = document.querySelector<HTMLFormElement>('form[data-article-id="today.mdx"]')!;
    const date = form.elements.namedItem("date") as HTMLInputElement;
    date.value = "2026-12-03";
    postMode = "error-with-message";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await waitForRender();
    expect(document.querySelector("#feedback")?.textContent).toContain("保存失败示例");
    expect(form.querySelector("button")?.disabled).toBe(false);

    postMode = "error-without-message";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await waitForRender();
    expect(document.querySelector("#feedback")?.textContent).toContain("保存失败");
    expect(form.querySelector("button")?.disabled).toBe(false);

    postMode = "network-error";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await waitForRender();
    expect(document.querySelector("#feedback")?.textContent).toContain("network down");
  });

  it("shows API errors and fallback text when the schedule cannot load", async () => {
    loadOk = false;
    await startPage(true);
    expect(document.querySelector("#load-error")?.textContent).toContain("读取失败示例");

    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    vi.resetModules();
    document.body.innerHTML = shell;
    await import("../../scripts/blog-schedule/app.js");
    await waitForRender();
    expect(document.querySelector("#load-error")?.textContent).toContain("无法读取博客文件");
  });
});
