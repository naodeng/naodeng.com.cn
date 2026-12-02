import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseDocument } from "yaml";

const locales = ["zh-cn", "en"];
const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function shanghaiDate(date = new Date()) {
  const parts = dateFormatter.formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type).value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

async function filesIn(dir, relative = "") {
  const found = [];
  for (const entry of await readdir(path.join(dir, relative), { withFileTypes: true })) {
    const name = path.join(relative, entry.name);
    if (entry.isDirectory()) found.push(...await filesIn(dir, name));
    else if (entry.isFile() && entry.name.endsWith(".mdx") && !entry.name.startsWith("_")) found.push(name);
  }
  return found;
}

function parseArticle(source, file) {
  const match = /^---\r?\n([\s\S]*?)^---[ \t]*\r?$/m.exec(source);
  if (!match || match.index !== 0) throw new Error(`${file}: 缺少有效的 frontmatter`);
  const frontmatter = match[1];
  const document = parseDocument(frontmatter);
  if (document.errors.length) throw new Error(`${file}: frontmatter 解析失败`);
  const title = document.get("title");
  const dateNode = document.get("date", true);
  const draftNode = document.get("draft", true);
  const rawDate = dateNode?.value;
  const datePart = typeof rawDate === "string" ? rawDate.match(/^\d{4}-\d{2}-\d{2}/)?.[0] : undefined;
  const date = new Date(rawDate);
  if (typeof title !== "string" || !datePart || !validDate(datePart) || Number.isNaN(date.valueOf())) {
    throw new Error(`${file}: 标题或日期无效`);
  }
  if (draftNode && typeof draftNode.value !== "boolean") throw new Error(`${file}: draft 必须是布尔值`);
  return {
    source,
    frontmatter,
    frontmatterStart: source.indexOf("\n") + 1,
    dateNode,
    draftNode,
    rawDate,
    title,
    date: shanghaiDate(date),
    draft: draftNode?.value ?? false,
  };
}

async function loadEntries(blogRoot) {
  const entries = new Map();
  for (const locale of locales) {
    const localeRoot = path.join(blogRoot, locale);
    for (const relative of await filesIn(localeRoot)) {
      const id = relative.split(path.sep).join("/");
      const file = path.join(localeRoot, relative);
      const parsed = parseArticle(await readFile(file, "utf8"), file);
      const entry = entries.get(id) ?? { id, variants: { "zh-cn": null, en: null } };
      entry.variants[locale] = { ...parsed, file };
      entries.set(id, entry);
    }
  }
  return [...entries.values()].sort((a, b) => a.id.localeCompare(b.id));
}

function publicEntry(entry) {
  const zh = entry.variants["zh-cn"];
  const en = entry.variants.en;
  const issues = [];
  if (!zh) issues.push("missing-zh-cn");
  if (!en) issues.push("missing-en");
  if (zh && en && zh.date !== en.date) issues.push("date-mismatch");
  if (zh && en && zh.draft !== en.draft) issues.push("draft-mismatch");
  const present = (item) => item ? { title: item.title, date: item.date, draft: item.draft } : null;
  return { id: entry.id, variants: { "zh-cn": present(zh), en: present(en) }, issues };
}

export async function readSchedule(blogRoot) {
  return (await loadEntries(blogRoot)).map(publicEntry);
}

function applyChanges(article, changes) {
  const edits = [];
  if (changes.date !== undefined && changes.date !== article.date) {
    const day = (value) => Date.parse(`${value}T00:00:00.000Z`);
    const originalDay = article.rawDate.slice(0, 10);
    const newDay = new Date(day(originalDay) + day(changes.date) - day(article.date)).toISOString().slice(0, 10);
    const [start, end] = article.dateNode.range;
    const raw = article.frontmatter.slice(start, end);
    edits.push({ start, end, text: raw.replace(originalDay, newDay) });
  }
  if (changes.draft !== undefined && changes.draft !== article.draft) {
    if (article.draftNode) {
      const [start, end] = article.draftNode.range;
      edits.push({ start, end, text: String(changes.draft) });
    } else {
      const start = article.frontmatter.indexOf("\n", article.dateNode.range[1]) + 1;
      const newline = article.frontmatter.includes("\r\n") ? "\r\n" : "\n";
      edits.push({ start, end: start, text: `draft: true${newline}` });
    }
  }
  let updated = article.frontmatter;
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    updated = updated.slice(0, edit.start) + edit.text + updated.slice(edit.end);
  }
  return article.source.slice(0, article.frontmatterStart) + updated + article.source.slice(article.frontmatterStart + article.frontmatter.length);
}

export async function writeArticleUpdates(updates) {
  const writes = updates.filter(({ article, content }) => content !== article.source);
  for (const { article } of writes) {
    if (await readFile(article.file, "utf8") !== article.source) {
      throw new Error("文章文件已被其他修改更新，请刷新页面后重试。");
    }
  }
  for (const { article, content } of writes) await writeFile(article.file, content, "utf8");
}

let updateQueue = Promise.resolve();

export function updateArticle(blogRoot, id, changes) {
  const operation = updateQueue.then(() => updateArticleNow(blogRoot, id, changes));
  updateQueue = operation.catch(() => {});
  return operation;
}

async function updateArticleNow(blogRoot, id, changes) {
  if (typeof id !== "string" || !changes || typeof changes !== "object" || Array.isArray(changes)) throw new Error("无效的修改请求");
  const keys = Object.keys(changes);
  if (!keys.length || keys.some((key) => !["date", "draft"].includes(key))) throw new Error("请选择要修改的字段");
  if ("date" in changes && !validDate(changes.date)) throw new Error("日期无效");
  if ("draft" in changes && typeof changes.draft !== "boolean") throw new Error("draft 必须是布尔值");
  const entry = (await loadEntries(blogRoot)).find((item) => item.id === id);
  if (!entry) throw new Error("找不到文章");
  const updates = Object.values(entry.variants).filter(Boolean).map((article) => ({ article, content: applyChanges(article, changes) }));
  await writeArticleUpdates(updates);
  return (await readSchedule(blogRoot)).find((item) => item.id === id);
}
