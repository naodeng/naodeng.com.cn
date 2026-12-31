# docs

长期保存的项目文档目录。

## 待实施计划

- [SEO 第四、第五阶段](superpowers/plans/2026-12-31-seo-follow-up.md)涵盖上线核验、双语专题、性能与搜索复盘。

## 目录地图

- `standards/`: 长期有效的规范（博文、SEO、Wiki 格式等）
  - [SEO 维护指南](standards/seo-maintenance.md)：全站验证流程、双语规则与内容优化方向
  - [博文写作与审核规范](standards/blog-article-writing-review.md)：来源覆盖、双语校对、标题、排期与发布前检查
  - [开发改动验证指南](standards/development-verification.md)：按改动范围选择本地检查，并处理 E2E 不稳定项
- `architecture/`: 模板与架构约定（词条模板等）
- `skills/`: 站点维护技能（Claude Skill 格式，含 OpenAI agent 配置）
  - `blog-series-drafting/`: 博客系列双语草稿生成
  - `qa-wiki-term-research/`: QA Wiki 词条调研与合成
  - `wechat-cover-generator/`: 软件测试同学公众号封面生成与验收（V1.1-RC）
- `archive/`: 已完成的历史规划文档（需求 / 设计 / 任务 / 计划 / 规格），按主题归档，见 `archive/README.md`
- `temporary/`: 临时产物与脚本输出，见下表

## temporary/ 内容说明

| 目录 | 内容 | 维护方式 |
| --- | --- | --- |
| `temporary/blog/` | 9 个博客系列双语草稿（标「发布版」，尚未迁入 `src/blog/`） | 手工迁移后删除 |
| `temporary/qa-wiki/` | 41 个 Wiki 词条的合成页面 | 词条上站后可按需清理 |
| `temporary/qa-wiki-temp/` | 词条调研工作簿与抓取缓存（含 385KB 缓存文件） | 同上 |
| `temporary/issue/` | `scripts/wiki-aiwiki-integrity-check.mjs` 的检查报告输出 | 脚本自动生成，勿手工编辑 |
| `temporary/seo/` | `scripts/seo-static-check.mjs` 的基线报告与模板 | 脚本自动生成，勿手工编辑 |

## 约定

- 当前主题以根目录 [DESIGN.md](../DESIGN.md) 为准，机器可读设计同步到 [design.json](../.impeccable/design.json)。旧 Zenix 和 Diffuse Glass 文档只保留历史背景，不作为当前实现指令。

- 新的长期文档放入 `docs/` 对应目录；规范类进 `standards/`，模板类进 `architecture/`。
- 已完成的计划、规格、需求、设计、任务文档移入 `docs/archive/`，不再留在顶层目录。
- 文档内引用路径使用当前目录结构；归档移动时必须同步修正引用。
- 脚本输出一律写入 `temporary/`，不放入长期目录。
