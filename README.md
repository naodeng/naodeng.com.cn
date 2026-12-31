# Nao's Blog

<div align="center">

[![Deploy to Cloudflare Workers](https://github.com/naodeng/naodeng.com.cn/actions/workflows/deploy-cloudflare.yml/badge.svg)](https://github.com/naodeng/naodeng.com.cn/actions/workflows/deploy-cloudflare.yml)
[![E2E Tests](https://github.com/naodeng/naodeng.com.cn/actions/workflows/e2e.yml/badge.svg)](https://github.com/naodeng/naodeng.com.cn/actions/workflows/e2e.yml)
[![Github Pages Deployment](https://github.com/naodeng/naodeng.com.cn/actions/workflows/gh-pages.yml/badge.svg)](https://github.com/naodeng/naodeng.com.cn/actions/workflows/gh-pages.yml)
[![Last Commit](https://img.shields.io/github/last-commit/naodeng/naodeng.com.cn)](https://github.com/naodeng/naodeng.com.cn/commits/main)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-blue.svg)](https://polyformproject.org/licenses/noncommercial/1.0.0/)

🌐 [inaodeng.com](https://inaodeng.com) | 📝 [Blog](https://inaodeng.com/zh-cn/blog/) | 📚 [Wiki](https://inaodeng.com/zh-cn/wiki/)

</div>

## 📖 关于 | About

Welcome to my blog! This blog is dedicated to sharing my thoughts and ideas on various topics including software testing, automation, development practices, and more.

欢迎来到我的博客！这个博客致力于分享我在软件测试、自动化、开发实践等各个主题上的想法和见解。

### 首页 | Home

`src/components/home/HomeStack.astro` 的三层 SVG 随资源入口的悬停或键盘焦点联动。三层示例分别链接到需求分析技能、测试用例编写提示词和智能体评测词条。任务区按规划、执行和报告筛选，按 `/` 打开全站搜索。

The three SVG layers in `src/components/home/HomeStack.astro` respond to hover and keyboard focus on the resource links. The examples link to the requirements analysis skill, test case writing prompt and agent evals entry. Filter tasks by stage or press `/` to search the site.

### QA Skills

[技能目录](https://inaodeng.com/zh-cn/qaskills/)在浏览器中按中英文名称、任务别名和简介匹配技能。快捷任务、专项技能摘要和关联关键词维护在 `src/data/qaSkillTaskPaths.ts`。每页默认展示 12 个技能，可切换到 24 或 48 个。筛选、视图、页码和每页数量保存在网址中，收藏和最近浏览只保存在本机浏览器。

The [skill directory](https://inaodeng.com/en/qaskills/) searches bilingual names, task aliases and descriptions locally. Maintain shortcuts, specialist summaries and related keywords in `src/data/qaSkillTaskPaths.ts`. Pages show 12 skills by default, with options for 24 or 48. URLs preserve filters, view, page and page size. Saved and recently opened skills stay in the current browser.

技能目录支持在桌面侧栏或移动端底部面板预览输入、输出和使用建议。首次预览时按当前语言加载与详情页同源的 `/{lang}/qaskills/preview.json`，预览与卡片共用收藏状态。

新增 Skill 时，在 `src/data/qaSkillDeliverables.ts` 同步维护中英文输入和交付物，供快速预览、详情摘要和阶段指南共用。阶段指南沿用 `LIFECYCLE_PATH_STAGES` 的顺序。构建时用 Noto Sans SC、fontkit 和 sharp 为每页生成 1200×630 的分享图，无需浏览器加载字体。

详情页在桌面侧栏和移动端抽屉中提供安装命令、调用示例与文档预览。目录和详情页通过 `src/components/qaskills/storage.ts` 共用浏览器内的收藏记录。

The Skills directory lets users compare inputs, outputs and usage guidance in a side panel or mobile sheet. The first preview loads the localized `/{lang}/qaskills/preview.json` generated from the same data as the detail pages. Preview and card favorites share one browser-local state.

When adding a Skill, maintain both languages in `src/data/qaSkillDeliverables.ts` for previews, guide summaries and stage pages. Stage guides follow `LIFECYCLE_PATH_STAGES`. Noto Sans SC, fontkit and sharp render 1200×630 share images at build time without loading the font in the browser.

Skill details show installation instructions, invocation examples and document previews in a desktop sidebar or mobile drawer. The directory and detail pages share browser-local favorites through `src/components/qaskills/storage.ts`.

### QA Prompts

[提示词目录](https://inaodeng.com/zh-cn/prompts/)支持按任务和领域搜索筛选，默认每页展示 12 个提示词。首页和后续静态分页共用 `src/components/prompts/PromptLibrary.astro`，从第 2 页起使用 `/[lang]/prompts/page/[page]/`。搜索和筛选结果通过查询参数分享。目录组件位于 `src/components/prompts/PromptDirectory.astro`，搜索和展示逻辑位于 `src/utils/promptDirectory.ts`。收藏和最近浏览保存在本机浏览器。

The [prompt directory](https://inaodeng.com/en/prompts/) supports task and area filters, with 12 prompts per page by default. The first page and subsequent pages share `src/components/prompts/PromptLibrary.astro`. Static links start at `/[lang]/prompts/page/2/`, while search and filter links use query parameters. The directory component lives in `src/components/prompts/PromptDirectory.astro` and its search and card logic in `src/utils/promptDirectory.ts`. Saved prompts and recent visits stay in the current browser. The sync script records the last successful sync date in `src/data/promptSync.json`. The legacy `/prompts/all/` route keeps filtered links and a full no-script list available.

Both directories use `src/utils/directoryNavigation.ts` to preserve filters across language switches and browser history, and to keep results visible below the sticky search bar after pagination.

## 🚀 技术栈 | Tech Stack

<div align="center">

### 核心技术 | Core Technologies

![Astro](https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white)
![MDX](https://img.shields.io/badge/MDX-1B1F24?style=for-the-badge&logo=mdx&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

### 部署与 CI/CD | Deployment & CI/CD

![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white)
![Wrangler](https://img.shields.io/badge/Wrangler-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)

### 测试与分析 | Testing & Analytics

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![Google Analytics](https://img.shields.io/badge/Google_Analytics-E37400?style=for-the-badge&logo=google-analytics&logoColor=white)

### 搜索与评论 | Search & Comments

![Local Search](https://img.shields.io/badge/Local_Search-334155?style=for-the-badge&logo=search&logoColor=white)
![Giscus](https://img.shields.io/badge/Giscus-181717?style=for-the-badge&logo=github&logoColor=white)

</div>

## ✨ 特性 | Features

- 🌍 **双语支持 | Bilingual Support** - 完整支持中英文 | Full support for English and Chinese
- 🎨 **现代设计 | Modern Design** - 简洁响应式界面 | Clean and responsive UI
- 🔍 **本地搜索 | Local Search** - 基于本地索引的快速搜索 | Fast search powered by local index
- 💬 **Giscus 评论 | Giscus Comments** - 基于 GitHub 的评论系统 | GitHub-based comment system
- 📊 **Google Analytics** - 访客数据分析 | Track visitor insights
- 🚀 **边缘部署 | Edge Deployment** - 部署在 Cloudflare Workers 实现全球高性能 | Deployed on Cloudflare Workers for global performance
- 🧪 **E2E 测试 | E2E Testing** - 使用 Playwright 进行全面的端到端测试 | Comprehensive end-to-end tests with Playwright
- 📱 **移动端友好 | Mobile Friendly** - 完全响应式设计 | Fully responsive design
- 🎯 **SEO 优化 | SEO Optimized** - 内置 SEO 最佳实践 | Built-in SEO best practices

## 📁 项目目录 | Project Structure

- `src/`：站点源码（页面、组件、内容）
- `public/`：静态资源
- `tests/`：测试项目（unit + e2e）
- `scripts/`：自动化脚本
- `docs/`：长期文档（requirements/design/tasks/architecture/standards）
- `docs/temporary/`：临时探索与脚本输出

已移除 `/en/docs/*` 与 `/zh-cn/docs/*` 的 Astro 模板示例页；`src/layouts/Docs.astro` 仍为百科、Guild 和周刊提供共享阅读布局。仓库根目录的 `docs/` 是维护文档，不是公开页面。

The Astro demo pages under `/en/docs/*` and `/zh-cn/docs/*` have been retired. `src/layouts/Docs.astro` remains the shared layout for the encyclopedias, Guild, and weekly digest. The root `docs/` directory contains repository documentation.

## 🛠️ 环境要求 | Requirements

- Node.js `22.12.0` 或更高版本
- npm `10` 或更高版本

## ▶️ 本地运行 | Local Development

```bash
npm install
npm run build
npm test
```

### 博客排期 | Blog Schedule

```bash
npm run blog:schedule
```

打开 `http://127.0.0.1:4319/`，在月历中查看草稿及待发布文章，按标题搜索并调整日期或草稿状态。工具读取 `src/blog/`，按相同相对路径合并中英文文章，保存时只更新现有文件的日期和状态。缺少译文或双语状态不一致时会显示提示。修改后可通过 Git 检查差异，再按原有流程提交 PR、构建和部署；草稿不会因日期到达自动发布。按 `Ctrl+C` 停止服务。

Open `http://127.0.0.1:4319/` to browse drafts and scheduled posts in a calendar, search by title, and edit dates or draft status. The local tool pairs translations by their relative path under `src/blog/` and updates only those fields in existing files. Missing translations and mismatches are shown in the calendar. Review the resulting Git diff and follow the usual PR, build, and deployment workflow; drafts are not published automatically when their date arrives. Press `Ctrl+C` to stop the server.

排期工具的隔离浏览器测试 | Isolated browser tests for the scheduler:

```bash
npm --prefix tests run test:e2e:blog-schedule
```

## 🤝 贡献 | Contributing

我非常重视读者的反馈和贡献。如果您在我的博客文章中发现任何错误或遗漏，或者如果您有额外的内容建议，请不要犹豫，直接在 GitHub 上提交 Pull Request（PR）。

I value feedback and contributions from my readers. If you notice any errors or omissions in my blog posts, or if you have suggestions for additional content, please don't hesitate to submit a Pull Request (PR) on GitHub. I will review your changes and merge them into the main branch if they are appropriate.

### 如何贡献 | How to Contribute

1. Fork 本仓库 | Fork the repository
2. 创建特性分支 | Create your feature branch (`git checkout -b feature/amazing-feature`)
3. 提交更改 | Commit your changes (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 | Push to the branch (`git push origin feature/amazing-feature`)
5. 开启 Pull Request | Open a Pull Request

## 📧 联系方式 | Contact

- 网站 | Website: [inaodeng.com](https://inaodeng.com)
- GitHub: [@naodeng](https://github.com/naodeng)

---

<div align="center">

Made with ❤️ by [Nao Deng](https://github.com/naodeng)

</div>

## 📄 许可证 | License

<div align="center">

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-blue.svg)](https://polyformproject.org/licenses/noncommercial/1.0.0/)

</div>

本项目采用 [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/) 进行许可（中文摘要见 [LICENSE.zh-CN.md](LICENSE.zh-CN.md)）。

This work is licensed under the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/).

### 许可说明 | License Summary

**允许的用途 | Permitted purposes:**
- ✅ **非商业目的** — 任何非商业目的 | **Noncommercial purposes** — any noncommercial purpose
- ✅ **个人使用** — 研究、实验、个人学习、爱好项目等无商业应用预期的使用 | **Personal uses** — research, experiment, personal study, hobby projects, and similar uses without anticipated commercial application
- ✅ **非商业组织** — 慈善、教育、公共研究、公共安全或健康、环保组织及政府机构 | **Noncommercial organizations** — charitable, educational, public research, public safety or health, environmental, and government institutions
- ✅ **合理使用** — 法律赋予的合理使用权利不受限制 | **Fair use** — rights under the law are not limited by these terms

**要求与限制 | Requirements and limits:**
- 📝 **保留通知** — 分发副本时必须附上许可条款或其 URL，以及 `Required Notice:` 声明行 | **Notices** — anyone receiving a copy must also receive these terms (or their URL) and all `Required Notice:` lines
- 🚫 **不许可商业使用** — 商业使用需单独授权 | **No commercial use** — commercial use requires separate authorization
- ⚠️ **无担保** — 软件按"现状"提供 | **No Liability** — the software comes as is, without warranty

### 商业使用 | Commercial Use

如需商业使用，请联系作者获取授权。

For commercial use, please contact the author for authorization.

详见 [LICENSE](LICENSE) 文件。| See the [LICENSE](LICENSE) file for details.
