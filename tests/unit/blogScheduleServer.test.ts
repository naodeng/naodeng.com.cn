import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import http from "node:http";
import type { Server } from "node:http";
import { createScheduleServer } from "../../scripts/blog-schedule/server.mjs";

let root: string;
let server: Server;
let base: string;
const source = '---\ntitle: "Draft"\ndate: 2026-12-01T09:00:00.000Z\ndraft: true\n---\n\nBody\n';

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "blog-schedule-http-"));
  for (const locale of ["en", "zh-cn"]) {
    await mkdir(path.join(root, locale));
    await writeFile(path.join(root, locale, "draft.mdx"), source);
  }
  server = createScheduleServer({ blogRoot: root });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Server did not bind TCP");
  base = `http://127.0.0.1:${address.port}`;
});

afterEach(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await rm(root, { recursive: true, force: true });
});

function post(body: unknown, headers: Record<string, string> = {}, pathname = "/api/articles") {
  return fetch(`${base}${pathname}`, {
    method: "POST",
    headers: { origin: base, "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("local schedule HTTP server", () => {
  it("reads and updates both real fixture files through its same-origin API", async () => {
    const response = await fetch(`${base}/api/articles`);
    expect(response.status).toBe(200);
    const initial = await response.json();
    expect(initial.articles[0]).toMatchObject({ id: "draft.mdx", variants: { en: { draft: true }, "zh-cn": { draft: true } } });
    expect(initial.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const saved = await post({ id: "draft.mdx", date: "2026-12-07", draft: false });
    expect(saved.status).toBe(200);
    expect((await saved.json()).article.variants.en).toMatchObject({ date: "2026-12-07", draft: false });
    for (const locale of ["en", "zh-cn"]) {
      expect(await readFile(path.join(root, locale, "draft.mdx"), "utf8")).toBe(source.replace("2026-12-01", "2026-12-07").replace("draft: true", "draft: false"));
    }
  });

  it("serves only its local page assets and rejects non-GET asset requests", async () => {
    for (const [pathname, type] of [["/", "text/html"], ["/app.js", "text/javascript"], ["/style.css", "text/css"]]) {
      const response = await fetch(`${base}${pathname}`);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain(type);
      expect(await response.text()).not.toBe("");
    }
    expect((await post({ id: "draft.mdx", draft: false }, { origin: base }, "/")).status).toBe(404);
  });

  it("rejects foreign origins, spoofed hosts and non-JSON submissions", async () => {
    const foreign = await post({ id: "draft.mdx", draft: false }, { origin: "https://example.com" });
    expect(foreign.status).toBe(403);
    const missingOrigin = await fetch(`${base}/api/articles`, { method: "POST", headers: { "content-type": "application/json" }, body: '{"id":"draft.mdx","draft":false}' });
    expect(missingOrigin.status).toBe(403);
    const fakeHostStatus = await new Promise<number | undefined>((resolve, reject) => {
      http.get(`${base}/api/articles`, { headers: { host: "example.com" } }, (response) => {
        response.resume();
        response.on("end", () => resolve(response.statusCode));
      }).on("error", reject);
    });
    expect(fakeHostStatus).toBe(403);
    const plain = await post('{"id":"draft.mdx","draft":false}', { "content-type": "text/plain" });
    expect(plain.status).toBe(415);
    expect(await readFile(path.join(root, "en", "draft.mdx"), "utf8")).toBe(source);
  });

  it("rejects malformed JSON, invalid fields, and unknown endpoints", async () => {
    expect((await post("{" )).status).toBe(400);
    expect((await post("null")).status).toBe(400);
    expect((await post("[]")).status).toBe(400);
    expect((await post({ id: "draft.mdx", date: "2026-02-30" })).status).toBe(400);
    expect((await post({ id: "draft.mdx", draft: false, unexpected: true })).status).toBe(400);
    expect((await post({ id: "../draft.mdx", draft: false })).status).toBe(400);
    expect((await fetch(`${base}/anything-else`)).status).toBe(404);
    expect(await readFile(path.join(root, "zh-cn", "draft.mdx"), "utf8")).toBe(source);
  });

  it("rejects submissions with a missing content type or oversized body", async () => {
    const missingType = await new Promise<number>((resolve, reject) => {
      const request = http.request(`${base}/api/articles`, { method: "POST", headers: { origin: base } }, (response) => {
        response.resume();
        response.on("end", () => resolve(response.statusCode ?? 0));
      });
      request.on("error", reject);
      request.end('{"id":"draft.mdx","draft":false}');
    });
    expect(missingType).toBe(415);
    const oversized = await post("x".repeat(16_385));
    expect(oversized.status).toBe(400);
    expect((await oversized.json()).error).toBe("请求过大。");
    expect(await readFile(path.join(root, "en", "draft.mdx"), "utf8")).toBe(source);
  });
});
