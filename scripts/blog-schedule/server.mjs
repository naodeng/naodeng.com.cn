import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readSchedule, shanghaiDate, updateArticle } from "./store.mjs";

const directory = path.dirname(fileURLToPath(import.meta.url));
const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
]);

function send(response, status, content, contentType = "application/json; charset=utf-8") {
  response.writeHead(status, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'self'; base-uri 'none'; frame-ancestors 'none'",
  });
  response.end(contentType.startsWith("application/json") ? JSON.stringify(content) : content);
}

export function createScheduleServer({ blogRoot }) {
  const server = createServer(async (request, response) => {
    const address = server.address();
    const host = `127.0.0.1:${address.port}`;
    const origin = `http://${host}`;
    if (request.headers.host !== host || (request.headers.origin && request.headers.origin !== origin)) {
      send(response, 403, { error: "只允许本机页面访问。" });
      return;
    }
    const pathname = new URL(request.url, origin).pathname;
    try {
      if (request.method === "GET" && pathname === "/api/articles") {
        send(response, 200, { today: shanghaiDate(), articles: await readSchedule(blogRoot) });
        return;
      }
      if (request.method === "POST" && pathname === "/api/articles") {
        if (request.headers.origin !== origin) {
          send(response, 403, { error: "只允许本机页面修改文件。" });
          return;
        }
        if (!/^application\/json(?:\s*;|$)/i.test(request.headers["content-type"] ?? "")) {
          send(response, 415, { error: "请求格式无效。" });
          return;
        }
        const chunks = [];
        let bodySize = 0;
        for await (const chunk of request) {
          bodySize += chunk.length;
          if (bodySize > 16_384) throw new Error("请求过大。");
          chunks.push(chunk);
        }
        const payload = JSON.parse(Buffer.concat(chunks, bodySize).toString("utf8"));
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("请求格式无效。");
        const { id, ...changes } = payload;
        send(response, 200, { article: await updateArticle(blogRoot, id, changes) });
        return;
      }
      const asset = request.method === "GET" && assets.get(pathname);
      if (asset) {
        send(response, 200, await readFile(path.join(directory, asset[0]), "utf8"), asset[1]);
        return;
      }
      send(response, 404, { error: "未找到页面。" });
    } catch (error) {
      send(response, 400, { error: error.message });
    }
  });
  return server;
}
