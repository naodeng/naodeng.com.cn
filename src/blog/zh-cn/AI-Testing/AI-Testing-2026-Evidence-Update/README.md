# 2026 年 AI 软件测试系列（v1 Editorial）

本目录对应用户提供的 `ai-testing-2026-v1-editorial` 资料包，包含 12 篇中英文配对草稿，共 24 篇 MDX。所有语言版本均设为 `draft: true`，中英文共享文件名、发布日期和系列顺序。排期按北京时间计算，从 2026 年 12 月 20 日起每隔一个自然日安排两篇；frontmatter 保留 09:00 UTC 的时间值。

## 文章与顺序

| 顺序 | 主题 | 中文文件 | English file | 日期（UTC） |
| --- | --- | --- | --- | --- |
| 01 | 测试人员如何使用 AI | `01-how-testers-use-ai.mdx` | 同名文件 | 2026-12-20 |
| 02 | 按风险选择 AI 测试场景 | `02-ai-testing-applicability.mdx` | 同名文件 | 2026-12-22 |
| 03 | 判断 AI 生成测试是否有效 | `03-evaluating-test-cases.mdx` | 同名文件 | 2026-12-22 |
| 04 | AI 辅助探索性测试 | `04-ai-exploratory-testing.mdx` | 同名文件 | 2026-12-24 |
| 05 | 编写可维护的自动化测试 | `05-maintainable-automation.mdx` | 同名文件 | 2026-12-24 |
| 06 | 复杂 E2E 回归与跨系统证据 | `06-complex-e2e-regression.mdx` | 同名文件 | 2026-12-26 |
| 07 | 自愈测试与维护风险 | `07-ai-self-healing.mdx` | 同名文件 | 2026-12-26 |
| 08 | 测试预期与质量证据 | `08-test-oracle-evidence.mdx` | 同名文件 | 2026-12-28 |
| 09 | 评估 AI 测试投入产出 | `09-measuring-ai-testing-roi.mdx` | 同名文件 | 2026-12-28 |
| 10 | 从 Prompt、Skill 到 Agent 工作流 | `10-ai-testing-workflow.mdx` | 同名文件 | 2026-12-30 |
| 11 | AI 测试质量门禁 | `11-ai-testing-quality-gates.mdx` | 同名文件 | 2026-12-30 |
| 12 | QA 质量工程能力建设 | `12-qa-competencies.mdx` | 同名文件 | 2027-01-01 |

文件位于本目录对应的 `src/blog/zh-cn/` 与 `src/blog/en/` 系列目录中。

## 来源覆盖

引用编号按单篇文章定义；`T`、`P` 编号用于该篇的补充来源。

| 文章 | 主要来源与范围 |
| --- | --- |
| 01 使用现状 | E01 TestMu AI 调查；E02 Applause 功能测试报告；E08 Ministry of Testing 社区讨论；T01、T02 TesterHome 实践文章 |
| 02 场景选择 | E04 模型化测试预印本；W3C WCAG 2.2；Playwright Best Practices |
| 03 测试设计 | E05 实现先行与独立生成测试的预印本实验 |
| 04 探索测试 | E07 Playwright Test Agents；E08 社区实践经验 |
| 05 自动化维护 | E07 Playwright Test Agents；P02 Playwright Best Practices |
| 06 复杂 E2E | E07 Playwright Test Agents；E12 WebArena-Pro 基准；E13 LangWatch 单一工程决策记录；P03 Slack 非生产 E2E 实验 |
| 07 自愈测试 | E02 Applause 报告中的供应商评论；E07 Playwright Healer 功能说明 |
| 08 测试预期 | E06 Elixir 实证研究；E14 LLM 生成代码测试预印本；P01 ISSTA 论文 |
| 09 投入产出 | E15 GV-SE 软件工程工作流研究，非 QA 团队 ROI 实验 |
| 10 工作流 | E15 软件工程工作流研究；E16 Agent Skills 规范；E17 MCP 规范 |
| 11 质量门禁 | E01 TestMu AI 调查；E14 预印本 |
| 12 能力建设 | E01 TestMu AI 调查；E02 Applause 功能测试报告 |

## 事实边界与图表

- 资料包的研究登记截止日期为 2026 年 11 月 27 日。调查数字保留样本和自报性质；相关性不表述为因果。
- E04、E05、E14 等预印本或摘要结果仅按所研究的任务、模型和基准转述。WebArena-Pro 的 62.3% 是网页任务成功率，不是测试通过率或缺陷检出率。
- Slack 与 LangWatch 证据来自单一实验或单一项目记录；文章明确限制其外推范围。E15 研究的软件工程工作流成本不是 QA 团队经济 ROI。
- 退款、优惠券、订单、门禁等级、成本表和试点流程均标注为教学示例或编辑建议。SVG 为原创重绘或说明图，不冒充来源原图；模拟数字不作为实测结果。
- 旧版复杂 E2E 草稿中的 Slack 实验数据已并入第 06 篇，并以新稿替换旧稿，避免系列中出现重复的 E2E 篇。

## 技能复审与站点核对

- `blog-series-drafting` 与 `docs/standards/blog-article-writing-review.md`：检查配对、顺序、结构、来源、导航、frontmatter、可见 URL 和更多资源区。
- 中文 12 篇：完成两轮 `humanizer-zh` 审阅；第一轮检查空话、重复、歧义和不自然表达，第二轮对照来源复核事实、范围、时间和归因。
- 英文 12 篇：完成一轮 `humanizer` 审阅，并按英文读者习惯校对句意、术语、衔接与双语事实对应。
- `npm run build`：PASS。Astro 检查 0 errors、0 warnings、0 hints；静态构建生成 3,645 页，构建后 SEO 检查通过。Vite 输出一条 chunk-size warning。
- `npm run seo:check`：PASS。站点报告为 0 missing title、0 missing description、0 duplicate title、0 broken links、0 malformed Markdown links、0 legacy relative links。静态 SEO 检查不纳入 draft；本批草稿另做配对、引用、导航和资源路径核对。
- 草稿排除：PASS。构建产物和 sitemap 中没有本系列路由或文章标题；31 篇草稿（62 个 MDX 文件）仍全部为 `draft: true`。
- SVG：12 个本批图表与示意图均通过 XML 解析；桌面横版与 E2E 移动端竖版均已本地渲染复核。SEO 脚本生成的报告已恢复到运行前状态。
