import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createScheduleServer } from "../../scripts/blog-schedule/server.mjs";
import { shanghaiDate } from "../../scripts/blog-schedule/store.mjs";

const root = await mkdtemp(path.join(tmpdir(), "blog-schedule-e2e-"));
const today = shanghaiDate();
for (const locale of ["zh-cn", "en"]) await mkdir(path.join(root, locale));
async function article(locale, id, title, date = today, draft = true) {
  await writeFile(path.join(root, locale, id), `---\ntitle: "${title}"\ndate: ${date}T09:00:00.000Z\ndraft: ${draft}\n---\n\n# ${title}\n`);
}
await article("zh-cn", "adjust.mdx", "可调整草稿");
await article("en", "adjust.mdx", "Editable draft");
await article("zh-cn", "recover.mdx", "筛选后恢复");
await article("en", "recover.mdx", "Restore after filter");
await article("zh-cn", "weekend.mdx", "周末提示");
await article("en", "weekend.mdx", "Weekend warning");
await article("zh-cn", "single.mdx", "仅有中文版");
await article("zh-cn", "mismatch.mdx", "状态不一致");
await article("en", "mismatch.mdx", "Different status", today, false);
await article("zh-cn", "published.mdx", "已经公开的文章", "2020-01-02", false);
await article("en", "published.mdx", "Already published", "2020-01-02", false);

const server = createScheduleServer({ blogRoot: root });
server.listen(43193, "127.0.0.1", () => console.log("fixture server ready"));
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => server.close(async () => {
  await rm(root, { recursive: true, force: true });
  process.exit(0);
}));
