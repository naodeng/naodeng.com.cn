import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { readSchedule, updateArticle, writeArticleUpdates } from "../../scripts/blog-schedule/store.mjs";

let root: string;

async function article(locale: string, name: string, text: string) {
  const file = path.join(root, locale, name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
  return file;
}

const chinese = '---\ntitle: "测试：\\"草稿\\""\ndescription: "原样保留"\ndate: 2026-12-01T20:30:00.000Z # 日期备注\ndraft: true\ntags: ["测试"]\n---\n\n# 中文正文\n';
const english = '---\r\ntitle: "Draft in English"\r\ndescription: "Keep me"\r\ndate: 2026-12-01T20:30:00.000Z\r\ndraft: true\r\n---\r\n\r\n# English body\r\n';

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "blog-schedule-test-"));
  await mkdir(path.join(root, "zh-cn"));
  await mkdir(path.join(root, "en"));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("local blog schedule", () => {
  it("pairs translations, reports missing or inconsistent versions, and uses Shanghai calendar dates", async () => {
    await article("zh-cn", "AI/example.mdx", chinese);
    await article("en", "AI/example.mdx", english);
    await article("zh-cn", "AI/single.mdx", '---\ntitle: "单语"\ndate: 2026-12-04\n---\n正文\n');
    await article("en", "AI/single-en.mdx", '---\ntitle: "English only"\ndate: 2026-12-04\n---\nText\n');
    await article("zh-cn", "AI/mismatch.mdx", '---\ntitle: "不一致"\ndate: 2026-12-01\ndraft: true\n---\n正文\n');
    await article("en", "AI/mismatch.mdx", '---\ntitle: "Mismatch"\ndate: 2026-12-03\ndraft: false\n---\nText\n');
    await article("en", "AI/_ignored.mdx", english);
    const rows = await readSchedule(root);
    expect(rows).toHaveLength(4);
    expect(rows.find((row: any) => row.id === "AI/example.mdx")).toMatchObject({
      variants: {
        "zh-cn": { title: '测试："草稿"', date: "2026-12-02", draft: true },
        en: { title: "Draft in English", date: "2026-12-02", draft: true },
      },
      issues: [],
    });
    expect(rows.find((row: any) => row.id === "AI/single.mdx")).toMatchObject({
      variants: { "zh-cn": { date: "2026-12-04", draft: false }, en: null },
      issues: ["missing-en"],
    });
    expect(rows.find((row: any) => row.id === "AI/single-en.mdx")).toMatchObject({
      variants: { "zh-cn": null, en: { date: "2026-12-04", draft: false } },
      issues: ["missing-zh-cn"],
    });
    expect(rows.find((row: any) => row.id === "AI/mismatch.mdx")).toMatchObject({
      variants: { "zh-cn": { date: "2026-12-01", draft: true }, en: { date: "2026-12-03", draft: false } },
      issues: ["date-mismatch", "draft-mismatch"],
    });
  });

  it("updates both languages while retaining timestamp, comments, line endings and body", async () => {
    const zhFile = await article("zh-cn", "AI/example.mdx", chinese);
    const enFile = await article("en", "AI/example.mdx", english);
    const updated = await updateArticle(root, "AI/example.mdx", { date: "2026-12-03", draft: false });
    expect(updated.variants["zh-cn"]).toMatchObject({ date: "2026-12-03", draft: false });
    expect(updated.variants.en).toMatchObject({ date: "2026-12-03", draft: false });
    expect(await readFile(zhFile, "utf8")).toBe(chinese.replace("2026-12-01T20:30", "2026-12-02T20:30").replace("draft: true", "draft: false"));
    expect(await readFile(enFile, "utf8")).toBe(english.replace("2026-12-01T20:30", "2026-12-02T20:30").replace("draft: true", "draft: false"));
  });

  it("serializes concurrent edits so date and status updates both persist", async () => {
    await article("zh-cn", "AI/example.mdx", chinese);
    await article("en", "AI/example.mdx", english);
    await Promise.all([
      updateArticle(root, "AI/example.mdx", { date: "2026-12-03" }),
      updateArticle(root, "AI/example.mdx", { draft: false }),
    ]);
    expect(await readSchedule(root)).toMatchObject([{
      id: "AI/example.mdx",
      variants: {
        "zh-cn": { date: "2026-12-03", draft: false },
        en: { date: "2026-12-03", draft: false },
      },
    }]);
  });

  it("rejects a stale translation snapshot before writing either file", async () => {
    const zhFile = await article("zh-cn", "AI/example.mdx", chinese);
    const enFile = await article("en", "AI/example.mdx", english);
    const updates = [
      { article: { file: zhFile, source: chinese }, content: chinese.replace("draft: true", "draft: false") },
      { article: { file: enFile, source: english }, content: english.replace("draft: true", "draft: false") },
    ];
    const externalEdit = english.replace("Draft in English", "Externally edited title");
    await writeFile(enFile, externalEdit);
    await expect(writeArticleUpdates(updates)).rejects.toThrow("请刷新页面后重试");
    expect(await readFile(zhFile, "utf8")).toBe(chinese);
    expect(await readFile(enFile, "utf8")).toBe(externalEdit);
  });

  it("adds an absent draft field without changing a date-only value or other text", async () => {
    const source = '---\ntitle: "Article"\ndate: 2026-12-01 # keep\ntags: ["QA"]\n---\n\nBody\n';
    const file = await article("zh-cn", "single.mdx", source);
    await updateArticle(root, "single.mdx", { draft: true });
    expect(await readFile(file, "utf8")).toBe(source.replace("date: 2026-12-01 # keep\n", "date: 2026-12-01 # keep\ndraft: true\n"));
    await updateArticle(root, "single.mdx", { date: "2026-12-08", draft: false });
    expect(await readFile(file, "utf8")).toBe(source.replace("2026-12-01", "2026-12-08").replace("# keep\n", "# keep\ndraft: false\n"));
    expect((await readSchedule(root))[0]).toMatchObject({ variants: { "zh-cn": { date: "2026-12-08", draft: false }, en: null } });
  });

  it("preserves CRLF when adding a missing draft field", async () => {
    const source = '---\r\ntitle: "Article"\r\ndate: 2026-12-04\r\n---\r\nBody\r\n';
    const file = await article("zh-cn", "crlf.mdx", source);
    await updateArticle(root, "crlf.mdx", { draft: true });
    expect(await readFile(file, "utf8")).toBe(source.replace("date: 2026-12-04\r\n", "date: 2026-12-04\r\ndraft: true\r\n"));
  });

  it("only changes the selected field when translations initially differ", async () => {
    const zhFile = await article("zh-cn", "different.mdx", chinese);
    const enFile = await article("en", "different.mdx", english.replace("draft: true", "draft: false"));
    const result = await updateArticle(root, "different.mdx", { date: "2026-12-05" });
    expect(result.issues).toEqual(["draft-mismatch"]);
    expect(await readFile(zhFile, "utf8")).toContain("draft: true");
    expect(await readFile(enFile, "utf8")).toContain("draft: false");
  });

  it("leaves an unchanged article byte-for-byte intact", async () => {
    const source = '---\ntitle: "Article"\ndate: "2026-12-01"\n---\n\nBody\n';
    const file = await article("zh-cn", "same.mdx", source);
    await updateArticle(root, "same.mdx", { date: "2026-12-01", draft: false });
    expect(await readFile(file, "utf8")).toBe(source);
  });

  it("reads newly added articles on the next refresh", async () => {
    expect(await readSchedule(root)).toEqual([]);
    await article("zh-cn", "new.mdx", chinese);
    await article("en", "new.mdx", english);
    expect(await readSchedule(root)).toMatchObject([{ id: "new.mdx", issues: [] }]);
  });

  it.each([
    { id: "valid.mdx", changes: { date: "2026-02-30" } },
    { id: "valid.mdx", changes: { date: "not-a-date" } },
    { id: "valid.mdx", changes: { draft: "false" } },
    { id: "valid.mdx", changes: {} },
    { id: "../valid.mdx", changes: { draft: false } },
    { id: "missing.mdx", changes: { draft: false } },
  ])("rejects invalid requests without changing files: $id $changes", async ({ id, changes }) => {
    const file = await article("zh-cn", "valid.mdx", chinese);
    await expect(updateArticle(root, id, changes)).rejects.toThrow();
    expect(await readFile(file, "utf8")).toBe(chinese);
  });

  it.each([
    { name: "missing-delimiters.mdx", source: 'title: "Article"\ndate: 2026-12-01\n', error: "缺少有效的 frontmatter" },
    { name: "invalid-yaml.mdx", source: '---\ntitle: [\ndate: 2026-12-01\n---\n', error: "frontmatter 解析失败" },
    { name: "invalid-date.mdx", source: '---\ntitle: "Article"\ndate: December 1, 2026\n---\n', error: "标题或日期无效" },
    { name: "null-date.mdx", source: '---\ntitle: "Article"\ndate: null\n---\n', error: "标题或日期无效" },
    { name: "missing-title.mdx", source: '---\ndate: 2026-12-01\n---\n', error: "标题或日期无效" },
  ])("rejects invalid article metadata in $name", async ({ name, source, error }) => {
    await article("zh-cn", name, source);
    await expect(readSchedule(root)).rejects.toThrow(error);
  });

  it("rejects malformed request shapes before reading or changing articles", async () => {
    const file = await article("zh-cn", "valid.mdx", chinese);
    const update = updateArticle as any;
    await expect(update(root, 42, { draft: false })).rejects.toThrow("无效的修改请求");
    await expect(update(root, "valid.mdx", null)).rejects.toThrow("无效的修改请求");
    await expect(update(root, "valid.mdx", [])).rejects.toThrow("无效的修改请求");
    await expect(update(root, "valid.mdx", { state: true })).rejects.toThrow("请选择要修改的字段");
    expect(await readFile(file, "utf8")).toBe(chinese);
  });

  it("does not modify either translation if one has invalid frontmatter", async () => {
    const file = await article("zh-cn", "broken.mdx", chinese);
    await article("en", "broken.mdx", '---\ntitle: "Broken"\ndate: 2026-12-01\ndraft: maybe\n---\nBody\n');
    await expect(updateArticle(root, "broken.mdx", { draft: false })).rejects.toThrow();
    expect(await readFile(file, "utf8")).toBe(chinese);
  });
});
