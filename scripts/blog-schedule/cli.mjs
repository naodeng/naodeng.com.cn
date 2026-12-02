import path from "node:path";
import { fileURLToPath } from "node:url";
import { createScheduleServer } from "./server.mjs";

const directory = path.dirname(fileURLToPath(import.meta.url));
const blogRoot = path.resolve(directory, "../../src/blog");
const port = Number(process.env.BLOG_SCHEDULE_PORT ?? 4319);
const server = createScheduleServer({ blogRoot });

server.listen(port, "127.0.0.1", () => {
  const address = server.address();
  console.log(`博客排期已启动：http://127.0.0.1:${address.port}`);
  console.log("按 Ctrl+C 停止；此工具只修改本地文件，不会发布文章。");
});
