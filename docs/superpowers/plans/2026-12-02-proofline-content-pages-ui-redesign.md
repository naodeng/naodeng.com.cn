# Proofline 内容页 UI 改版实施计划

> 按任务逐项实施并复核。本次是已有页面的视觉改版，不改变内容、链接、筛选行为或页面元数据。

**目标：** 依照用户提供的 Proofline 设计系统，把 17 类内容页的桌面、移动、浅色和深色界面统一到现有视觉体系。

**方案：** 保留 Astro 路由、数据来源、语义结构和共享导航。优先复用全局语义色、排版、容器与 Docs 布局；页面族样式收敛在现有页面或组件内，避免影响已改版的首页、关于、Support 与两个产品官网。

**技术栈：** Astro、现有 CSS 自定义属性、浏览器视觉核对。

**设计依据：** 用户提供的 `stitch_homepage_ui_redesign_system/nao_s_blog_proofline_design_system.md` 与同目录 Stitch 页面稿。设计稿中的演示数据只作布局参考，生产页面继续使用仓库真实内容。

## 设计审阅结论

- Proofline 使用暖白/深灰画布、中性正文与细边框；青绿色只用于主要操作、链接状态、当前筛选和少量指标。两种主题切换时不改变布局。
- 正文沿用 Noto Sans / Noto Sans SC；长文维持可读行宽，代码与表格只在各自容器滚动。常规内容版心随宽屏渐进扩展。
- 卡片以清晰边界和轻微反馈建立层次，不引入玻璃效果、紫色光晕或大面积渐变。交互至少保留键盘焦点与 44px 触控高度，并尊重减少动态效果设置。
- Wiki、AI Wiki 和周刊首页使用 Docs 双栏索引布局；详情页提供阅读列、侧栏和目录。手机折叠/横向滚动侧栏与索引，避免挤压正文。
- 页面稿映射如下；对应深色稿使用同名 `_dark` 目录。

| 页面 | Stitch 参考稿 |
| --- | --- |
| 博客首页 / 详情 | `desktop_1` / `desktop_2`；`mobile_6` / `mobile_7` |
| QA Skills 首页 / 详情 | `desktop_3` / `qa_desktop_1`；`mobile_8` / `qa_mobile_1` |
| 提示词首页 / 列表 / 详情 | `desktop_4` / `qa_desktop_2` / `desktop_5`；`mobile_1` / `qa_mobile_2` / `mobile_2` |
| 测试百科首页 / 详情 | `desktop_9` / `desktop_12`；`mobile_9` / `mobile_12` |
| AI 百科首页 / 详情 | `ai_desktop` / `ai_agent_desktop`；`ai_mobile` / `ai_agent_mobile` |
| 资源 / 项目 | `desktop_11` / `desktop_6`；`mobile_11` / `mobile_3` |
| 自动化测试指南首页 / 详情 | `desktop_10` / `desktop_13`；`mobile_10` / `mobile_13` |
| AI-Native QA 周刊首页 / 单期详情 | `ai_native_qa_desktop` / `ai_native_qa_47_desktop`；对应 `*_mobile` 稿 |

## 全局约束

- 同步检查 `zh-cn` 与 `en`；页面稿中的文案、计数、链接和示例不得覆盖站点真实内容。
- 保留路由、href、SEO 元数据、结构化数据、搜索、筛选、复制、目录、分享、评论及主题切换行为。
- 不改首页、关于、Support、`dsh-qa` 与 `ai-test-auditor` 产品官网，不改共享 Header、Footer、部署配置或内容源文件。
- 使用已有 CSS 变量和组件。需要改变共享 Docs 呈现时，以页面族选择器限定范围，不影响其他 Docs 内容。
- 不加新依赖，不新增生成产物；保留工作区已有未跟踪图片。

## 重点复核

- 390px 下中文长标题、侧栏、过滤器和多列卡片能自然换行；页面本身不出现横向溢出。
- 768px、1024px 与 1440px 下索引、正文和侧栏保持预期层级；宽屏版心不拉宽长文阅读行。
- 深色主题下正文、辅助文字、边框、状态色和代码块保持清晰；切换主题不造成布局跳动。
- Wiki/周刊索引与详情、提示词筛选/复制、目录和 Guild 筛选仍使用原有目标和交互。

## 实施任务

### Task 1：博客列表与文章详情

**文件：** `src/pages/[lang]/blog/index.astro`、`src/pages/[lang]/blog/[...id].astro`、`src/styles/blog-index.css`。

- [x] 保留已符合设计的精选、筛选、卡片、目录和发现栏结构；收紧列表首屏留白与标题比例，并缩小详情标题。
- [x] 对照中英文桌面/移动页面复核窄屏折叠与正文边界；未更改文章查询、排序、链接或 SEO。

### Task 2：QA Skills 首页与详情

**文件：** `src/pages/[lang]/qaskills/index.astro`、`src/pages/[lang]/qaskills/[skillSlug].astro`，必要时限于被这两页使用的 Skill 组件。

- [x] 保留已有搜索、筛选侧栏、结果卡片、输出预览与快速开始区；统一首页和详情页标题尺寸。
- [x] 复核移动端筛选与详情内容顺序；保留现有搜索、过滤、复制和安装链接行为。

### Task 3：提示词首页、列表与详情

**文件：** `src/pages/[lang]/prompts/index.astro`、`src/pages/[lang]/prompts/all/index.astro`、`src/pages/[lang]/prompts/[testingType].astro`，必要时限于 `src/components/prompts/` 中页面内组件。

- [x] 保留现有搜索入口、任务/领域导航、过滤卡片、输入输出说明和正文面板；收敛首页区块间距、标题层级与列表/详情标题比例。详情页在移动端先展示标题与操作，再显示导航与正文。
- [x] 复核对应移动稿；保留过滤、查询参数、复制、版本切换、分享及目录状态，并实操验证搜索、清除筛选、侧栏展开和目录跳转。

### Task 4：测试百科与 AI 百科

**文件：** `src/components/WikiIndex.astro`、`src/pages/[lang]/wiki/{index.astro,[...slug].astro}`、`src/pages/[lang]/AIWiki/{index.astro,[...slug].astro}`。

- [x] 复用 `WikiIndex` 与 `Docs` 结构，保留索引统计、字母浏览、相关词条与目录；收敛索引及详情标题，并把测试百科和 AI 百科详情阅读宽度固定为约 72ch。
- [x] 对照中英文桌面/移动稿检查标题换行、表格与代码边界；保留许可说明、搜索与原有词条目标。

### Task 5：资源与项目

**文件：** `src/pages/[lang]/resources.astro`、`src/pages/[lang]/projects/index.astro`。

- [x] 收敛资源页头、区块标题与垂直节奏；将项目列表整理为响应式卡片网格。
- [x] 保留资源数据、筛选/锚点、外链属性和项目目标；复核双语文案在桌面/移动端的换行。

### Task 6：自动化测试指南

**文件：** `src/components/guild/GuildOverviewPage.astro`、`src/components/guild/GuildHero.astro`、`src/components/guild/TestTypeSection.astro`、`src/pages/[lang]/guild/[testType]/index.astro`。

- [x] 收紧 Guild 首页 Hero、统计和类型详情标题/头部留白；保留类型筛选、框架卡片与学习路径。
- [x] 保留内容集合、筛选和面包屑；所有新增样式限定在 Guild 页面。

### Task 7：AI-Native QA 周刊

**文件：** `src/pages/[lang]/ai-native-qa-weekly/index.astro`、`src/pages/[lang]/ai-native-qa-weekly/[...week].astro`、`src/components/AiQaWeeklyPage.astro`。

- [x] 收敛周刊首页标题和最新一期卡片；补充仅在手机显示的真实期数横向导航，并收窄详情阅读列、统一标题层级。
- [x] 保留真实期数、周期选择、内容排序、外链、分享和评论；确认移动端正文宽度与期数链接。

### Task 8：构建与视觉验收

**文件：** 上述目标文件；不新增自动化测试。

- [x] `npm run build`：PASS；Astro 检查 165 个文件 0 诊断，生成 3645 页；SEO 构建检查 PASS（3125 个可索引页面与 sitemap URL）。
- [x] 浏览器检查中英文 17 类目标模板的 390px 与 1440px 布局；抽查 768px、1024px 和 1920px。提示词详情 DOM 重排后补查英文 390px/768px，资源页手机 Hero 复查到位。检查浅/深主题，并实操验证提示词搜索、清除筛选、详情侧栏展开与目录跳转。
- [x] 对照 Stitch 复核桌面/手机关键页面层级、间距、排版与溢出；`git diff --check` PASS。保留现有未跟踪图片目录，未改范围外页面。

## 完成标准

17 类页面模板均按设计稿完成视觉调整；中英文、桌面/手机和浅/深主题没有明显布局或可读性问题；现有链接与页面行为保持；构建通过，并完成实际页面的浏览器视觉检查。
