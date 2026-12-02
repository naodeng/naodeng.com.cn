# 博客草稿排期 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 提供仅在本机运行、能直接修改双语博客日期和草稿状态的月历。

**Architecture:** 独立 Node 本机 HTTP 服务负责读取博客、校验请求和修改 MDX frontmatter；静态页面使用同源 API 显示日历和编辑表单。应用不进入 Astro 路由或构建输出。

**Tech Stack:** Node.js、yaml、原生 HTML/CSS/JavaScript、Vitest、TesterArmy。

**Spec:** `docs/superpowers/specs/2026-12-01-blog-schedule-design.md`

## Global Constraints

- Node.js >=22.12.0；npm；`develop` 直接开发，不创建 worktree 或功能分支。
- 不修改博客实际日期、状态或部署配置；不提交、推送或发布。
- 中文和英文按相同相对路径配对；日期按 Asia/Shanghai 的自然日显示。
- 变更保留未修改的 frontmatter、正文、换行和原有时间语义。
- 未配对或日期/状态不一致时展示实际情况，不静默补稿或覆盖。

## Review Focus

- 日历跨上海日期边界时，修改后保留原有时间、时区和相应日期。
- 非草稿没有 `draft` 字段时可设置草稿，再改回非草稿。
- 已配对文章更新两个文件；单语言或不一致文章显示事实，不虚构配对。
- 无效日期、状态、未知文件及外部来源请求不能写入本地文件。
- 搜索、切换全部文章、日期切换和保存后的重新读取在窄屏与桌面可用。

### Task 1: 本地博客读取与更新

**Files:** Create `scripts/blog-schedule/store.mjs`; modify `package.json`, `package-lock.json`; test `tests/unit/blogSchedule.test.ts`.

**Interfaces:** `readSchedule(blogRoot)` 返回按相对路径配对的条目及各语言标题、上海日期、状态；`updateArticle(blogRoot, id, {date?, draft?})` 只修改指定字段并返回最新条目。

- [x] 写入失败测试：双语配对、单语言与不一致、包含转义字符的标题，以及未来/日期边界。
- [x] 写入失败测试：同步日期和状态、补写缺失的 draft 字段、保留正文和其他字段、拒绝无效输入与不存在的文章。
- [x] 运行定向 Vitest，先确认测试失败，再确认实现通过。
- [x] 实现读取与最小范围更新，显式添加项目依赖 `yaml`。
- [x] 重新运行上述测试并确认通过。

### Task 2: 仅本机服务

**Files:** Create `scripts/blog-schedule/server.mjs`; test `tests/unit/blogScheduleServer.test.ts`.

**Interfaces:** `createScheduleServer({blogRoot})` 返回 Node HTTP server；`GET /api/articles` 返回当前数据；`POST /api/articles` 使用 `{id,date?,draft?}` 更新文章；`GET /`、`/app.js`、`/style.css` 返回本地页面资源。

- [x] 写入失败测试：真实 HTTP 请求能读取并更新临时文件；异常输入、外部 Origin 和伪造 Host 不能写入文件。
- [x] 运行定向测试，先确认测试失败，再确认实现通过。
- [x] 实现本机绑定、同源校验、有限静态资源和 JSON API；配置 `npm run blog:schedule`。
- [x] 重新运行定向测试并确认通过。

### Task 3: 月历、说明与验收

**Files:** Create `scripts/blog-schedule/index.html`, `app.js`, `style.css`; modify `README.md`; add dedicated TesterArmy coverage in `tests/`.

**Interfaces:** 页面从 `/api/articles` 读取；选日期后以表单提交 `/api/articles`，成功后刷新数据；默认筛选草稿及未来非草稿，可切换全部文章。

- [x] 先写失败的浏览器行为测试：月历、搜索、切换全部文章、编辑并刷新、缺失配对、不一致、无结果和手机宽度。
- [x] 对照确认过的 B 原型实现页面及反馈；展示冲突和周末提示但不自动改期。
- [x] README 同步补充中英文启动方式、保存行为与发布边界。
- [x] 使用隔离测试数据运行定向 TesterArmy E2E；运行 `npm test`、`npm run build`，检查生产构建不包含工具；对照原型检查桌面和手机截图，审查 Git diff。
