import { test } from "@e2e-dev/web";
import { expect } from "e2e";

const homepages = [
  { locale: "zh-cn", heading: "把测试任务变成可执行的下一步" },
  { locale: "en", heading: "Turn testing tasks into actionable next steps" },
] as const;

const bentoLinks = [
  { path: "/qaskills/", zh: "QA 技能", en: "QA Skills" },
  { path: "/prompts/", zh: "提示词", en: "Prompts" },
  { path: "/AIWiki/", zh: "AI 百科", en: "AI Wiki" },
] as const;

for (const { locale, heading } of homepages) {
  test(`${locale} homepage keeps the task, content, and product entry points`, async ({ app, browser, screen }) => {
    await app.open(`/${locale}/`);

    await expect(screen.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
    await expect(browser.locator("[data-home-task]")).toHaveCount(6);
    await expect(browser.locator("[data-home-capability]")).toHaveCount(3);
    await expect(browser.locator(".home-explore-grid .home-card")).toHaveCount(4);
    await expect(browser.locator(".home-post-list > li")).toHaveCount(4);
    await expect(browser.locator("[data-bento-item]")).toHaveCount(3);
    await expect(browser.locator(".hero-bento__icon")).toHaveCount(3);
    await expect(browser.locator(`.hero-bento__item[href='/${locale}/qaskills/']`)).toBeVisible();
    await expect(browser.locator(`.hero-bento__item[href='/${locale}/prompts/']`)).toBeVisible();
    await expect(browser.locator(`.hero-bento__item[href='/${locale}/AIWiki/']`)).toBeVisible();
    await expect(browser.locator(`.home-explore-grid .home-card[href='/${locale}/wiki/']`)).toBeVisible();
    await expect(browser.locator(`.home-product-link[href='/${locale}/dsh-qa/']`)).toBeVisible();
    await expect(browser.locator(`.home-product-link[href='/${locale}/ai-test-auditor/']`)).toBeVisible();
    await expect(browser.locator("#home-product-links-title")).toHaveText(locale === "zh-cn" ? "产品官网" : "Product sites");
    await expect(browser.locator(".home-prompts, .home-qaskills, .home-projects, .home-guild, .home-wiki, .home-aiwiki, .home-tags")).toHaveCount(0);
    if (locale === "zh-cn") {
      await expect(browser.locator(".home-product-link strong").nth(0)).toHaveText("DSH-QA");
      await expect(browser.locator(".home-product-link strong").nth(1)).toHaveText("AI test audit");
      await expect(browser.locator(".task-card__chip").filter({ hasText: "技能" }).first()).toBeVisible();
    }

    const entryCounts = await browser.evaluate(() => ({
      taskIcons: document.querySelectorAll(".task-card__icon").length,
      capabilityIcons: document.querySelectorAll(".capability-item__icon").length,
      exploreChips: document.querySelectorAll(".home-explore-grid .home-card__chip").length,
    }));
    expect(entryCounts).toEqual({ taskIcons: 6, capabilityIcons: 3, exploreChips: 4 });

    const sectionOrder = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".home-page > section"), (section) =>
        ["home-hero", "home-task-navigator", "home-capability-guide", "home-latest-posts", "home-explore-hub", "home-product-sites", "home-learning-resources"].find((name) => section.classList.contains(name)) ?? "other",
      ),
    );
    expect(sectionOrder).toEqual([
      "home-hero",
      "home-task-navigator",
      "home-capability-guide",
      "home-latest-posts",
      "home-explore-hub",
      "home-product-sites",
      "home-learning-resources",
    ]);
  });

  test(`${locale} homepage hero paths and task cards lead to the right places`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);

    await expect(browser.locator(".home-hero__ctas a")).toHaveCount(2);
    await expect(browser.locator(".home-hero__ctas a").nth(0)).toHaveAttribute("href", "#home-task-navigator");
    await expect(browser.locator(".home-hero__ctas a").nth(1)).toHaveAttribute("href", `/${locale}/qaskills/`);

    for (const [index, link] of bentoLinks.entries()) {
      const item = browser.locator("[data-bento-item]").nth(index);
      await expect(item).toHaveAttribute("href", `/${locale}${link.path}`);
      await expect(item).toContainText(locale === "zh-cn" ? link.zh : link.en);
    }

    // 单目标任务是「开始任务」入口，多目标任务拆成两个可独立打开的子入口。
    await expect(browser.locator(".task-card__cta")).toHaveCount(4);
    await expect(browser.locator(".task-card__links a")).toHaveCount(4);
    await expect(browser.locator(".task-card__cta").first())
      .toHaveAccessibleName(locale === "zh-cn" ? "开始任务：分析需求" : "Start task: Analyze requirements");
    await expect(browser.locator("[data-home-task='requirements'] .task-card__cta"))
      .toHaveAttribute("href", `/${locale}/qaskills/requirements-analysis/`);
    const multiTaskHrefs = await browser.evaluate(() =>
      Array.from(document.querySelectorAll("[data-home-task='test-cases'] .task-card__links a"), (link) => link.getAttribute("href")),
    );
    expect(multiTaskHrefs).toEqual([
      `/${locale}/qaskills/test-case-writing/`,
      `/${locale}/qaskills/test-case-reviewer/`,
    ]);
    const automationHrefs = await browser.evaluate(() =>
      Array.from(document.querySelectorAll("[data-home-task='automation'] .task-card__links a"), (link) => link.getAttribute("href")),
    );
    expect(automationHrefs).toEqual([
      `/${locale}/qaskills/api-testing/`,
      `/${locale}/qaskills/automation-testing/`,
    ]);

    // 区块标题里的「查看全部」直达博客列表。
    const latestAction = browser.locator(".home-latest-posts .home-section-heading__action");
    await expect(latestAction).toHaveAttribute("href", `/${locale}/blog/`);
    await expect(latestAction).toContainText(locale === "zh-cn" ? "查看全部" : "View all posts");

    // 首屏徽标计数与内容区实际数量一致，避免硬编码漂移。
    const counts = await browser.evaluate(() => {
      const firstNumber = (selector: string) => {
        const text = document.querySelector(selector)?.textContent ?? "";
        const match = text.match(/\d+/);
        return match ? Number(match[0]) : Number.NaN;
      };
      const badges = Array.from(document.querySelectorAll(".hero-bento__badge"), (badge) => {
        const match = (badge.textContent ?? "").match(/\d+/);
        return match ? Number(match[0]) : Number.NaN;
      });
      return {
        taskCards: document.querySelectorAll("[data-home-task]").length,
        heroTasks: badges[0],
        heroAiWiki: badges[2],
        exploreAiWiki: firstNumber(".home-explore-grid > li:nth-child(2) .home-card__meta"),
        exploreWiki: firstNumber(".home-explore-grid > li:nth-child(1) .home-card__meta"),
      };
    });
    expect(counts.heroTasks).toBe(counts.taskCards);
    expect(counts.heroAiWiki).toBe(counts.exploreAiWiki);
    expect(counts.exploreWiki).toBeGreaterThan(0);
    await expect(browser.locator(".home-primary-modes")).toHaveCount(0);
  });

  test(`${locale} homepage hero signal motion stays decorative and respects reduced motion`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);

    const heroSurface = await browser.evaluate(() => {
      const hero = getComputedStyle(document.querySelector(".home-hero")!);
      return {
        backgroundImage: hero.backgroundImage,
        backdropFilter: hero.backdropFilter,
        badge: document.querySelector(".home-hero__badge")?.textContent?.trim() ?? "",
        tracks: document.querySelectorAll(".hero-bento__track").length,
      };
    });
    expect(heroSurface.backgroundImage).toBe("none");
    expect(heroSurface.backdropFilter).toBe("none");
    expect(heroSurface.badge).not.toContain("PROOFLINE WORKSPACE");
    expect(heroSurface.badge).toContain(locale === "zh-cn" ? "面向软件测试与 AI 工程" : "A knowledge workspace for QA and AI engineering");
    expect(heroSurface.tracks).toBe(1);

    // 底部信号轨道跟随键盘焦点移动，纯视觉反馈不进入可访问名称。
    const readIndicator = () => browser.evaluate(() =>
      getComputedStyle(document.querySelector("[data-bento-indicator]")!).transform,
    );
    const initial = await readIndicator();
    await browser.locator("[data-bento-item]").nth(1).focus();
    await expect.poll(readIndicator).not.toBe(initial);
    await expect(browser.locator(".stack")).toHaveAttribute("aria-hidden", "true");
    await expect.poll(() => browser.evaluate(() =>
      getComputedStyle(document.querySelector('[data-layer="1"]')!).transform,
    )).not.toBe("none");
    await expect(browser.locator(".hero-bento__track")).toHaveAttribute("aria-hidden", "true");

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(`/${locale}/`);
    const motion = await browser.evaluate(() => ({
      layer: getComputedStyle(document.querySelector(".layer")!).transitionDuration,
      spotlight: getComputedStyle(document.querySelector(".home-hero__spotlight")!).display,
      indicator: getComputedStyle(document.querySelector("[data-bento-indicator]")!).transitionDuration,
    }));
    expect(motion.layer).toBe("0s");
    expect(motion.spotlight).toBe("none");
    expect(motion.indicator).toBe("0s");

    // 减弱动效时卡片悬停不再上浮。
    await browser.locator("[data-bento-item]").nth(1).hover();
    const hoverTransform = await browser.evaluate(() =>
      getComputedStyle(document.querySelector("[data-bento-item]:hover")!).transform,
    );
    expect(hoverTransform).toBe("none");
  });

  test(`${locale} homepage editorial hero and section headings keep clear visual hierarchy`, async ({ app, browser }) => {
    await browser.setViewport({ width: 1440, height: 900 });
    await app.open(`/${locale}/`);
    const metrics = await browser.evaluate(() => {
      const inner = document.querySelector(".home-task-navigator .home-inner")!.getBoundingClientRect();
      const title = document.querySelector(".home-task-navigator .home-band__title")!;
      const cardTitle = document.querySelector(".task-card h3")!;
      return {
        left: inner.left,
        right: window.innerWidth - inner.right,
        titleSize: Number.parseFloat(getComputedStyle(title).fontSize),
        cardTitleSize: Number.parseFloat(getComputedStyle(cardTitle).fontSize),
      };
    });
    expect(Math.abs(metrics.left - metrics.right)).toBeLessThanOrEqual(2);
    expect(metrics.titleSize).toBeGreaterThan(metrics.cardTitleSize * 1.5);
  });

  test(`${locale} homepage section headings share one title and subtitle hierarchy`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);
    for (const width of [390, 854, 1440, 2048, 3840]) {
      await browser.setViewport({ width, height: 900 });
      const headingStyles = await browser.evaluate(() => Array.from(
        document.querySelectorAll(".home-page .home-section-heading"),
        (heading) => {
          const title = heading.querySelector(".home-band__title")!;
          const subtitle = heading.querySelector(".home-band__subtitle");
          const titleStyle = getComputedStyle(title);
          const subtitleStyle = subtitle ? getComputedStyle(subtitle) : undefined;
          return {
            titleFont: titleStyle.fontFamily,
            titleSize: Number.parseFloat(titleStyle.fontSize),
            titleWeight: titleStyle.fontWeight,
            titleAlign: titleStyle.textAlign,
            subtitleSize: subtitleStyle ? Number.parseFloat(subtitleStyle.fontSize) : null,
          };
        },
      ));

      expect(headingStyles).toHaveLength(6);
      await expect(browser.locator(".home-section-heading__eyebrow")).toHaveCount(6);
      expect(new Set(headingStyles.map(({ titleFont, titleSize, titleWeight }) =>
        `${titleFont}|${titleSize}|${titleWeight}`,
      )).size).toBe(1);
      expect(headingStyles.every(({ titleAlign }) => titleAlign === "start")).toBe(true);
      expect(headingStyles.every(({ titleSize, subtitleSize }) => subtitleSize === null || titleSize > subtitleSize)).toBe(true);
    }
  });

  test(`${locale} homepage filters tasks by stage and opens site search`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);
    const visible = () => browser.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-home-task]"))
        .filter(card => card.offsetWidth > 0).map(card => card.dataset.homeTask),
    );
    await browser.locator('.filters input[value="plan"]').click();
    expect(await visible()).toEqual(["requirements", "strategy"]);
    await browser.keyboard.press("ArrowRight");
    expect(await visible()).toEqual(["test-cases", "automation"]);
    await browser.keyboard.press("ArrowRight");
    expect(await visible()).toEqual(["bugs", "reporting"]);
    await browser.locator('.filters input[value="all"]').click();
    expect(await visible()).toHaveLength(6);
    await browser.keyboard.press("/");
    const input = browser.locator("#search-input");
    await expect(input).toBeFocused();
    await input.press("/");
    await expect(input).toHaveValue("/");
    await input.press("Escape");
    await expect(browser.locator("#search-dialog")).toBeHidden();
  });

  test(`${locale} homepage examples link to localized content and lift their own layer`, async ({ app, browser }) => {
    await browser.setViewport({ width: 1440, height: 900 });
    await app.open(`/${locale}/`);
    const paths = ["qaskills/requirements-analysis", "prompts/test-case-writing", "AIWiki/agent-evals"];
    const samples = browser.locator("[data-sample]");
    await expect(samples).toHaveCount(paths.length);
    for (const [index, path] of paths.entries()) {
      const sample = samples.nth(index);
      await expect(sample).toHaveAttribute("href", `/${locale}/${path}/`);
      await sample.focus();
      await expect(sample).toBeFocused();
      await expect(browser.locator("[data-sample] .hint").nth(index)).toBeVisible();
      await expect.poll(() => browser.evaluate((i) =>
        getComputedStyle(document.querySelector(`[data-layer="${i}"]`)!).transform, index,
      )).not.toBe("none");
    }
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await samples.first().hover();
    expect(await browser.evaluate(() =>
      getComputedStyle(document.querySelector('[data-layer="0"]')!).transform,
    )).toBe("none");
    await samples.first().click();
    await expect(browser).toHaveURL(new RegExp(`/${locale}/qaskills/requirements-analysis/?$`));
  });

  test(`${locale} homepage aligns artwork, links and tasks from mobile to 4K`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);
    for (const [width, height] of [[320, 740], [390, 844], [768, 1024], [1440, 900], [1600, 900], [1920, 1080], [2313, 1230], [2560, 1440], [3840, 2160]]) {
      await browser.setViewport({ width, height });
      const layout = await browser.evaluate(async () => {
        await document.fonts.ready;
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const fontSize = (selector: string) => parseFloat(getComputedStyle(document.querySelector(selector)!).fontSize);
        const art = rect(".stack");
        const shortcuts = rect(".hero-bento");
        const tasks = rect(".task-grid");
        const intro = rect(".home-hero__statement");
        const panel = rect(".home-hero .home-inner");
        const left = innerWidth >= 1600 ? intro.left : panel.left;
        const right = innerWidth >= 1600 ? shortcuts.right : panel.right;
        return {
          gap: innerWidth < 761 ? art.top - intro.bottom : art.left - intro.right,
          alignment: Math.abs(left - tasks.left) + Math.abs(right - tasks.right),
          centerOffset: Math.abs(panel.left + panel.right - document.documentElement.clientWidth),
          panelWidth: panel.width,
          headerOffset: Math.abs(rect(".header-shell").left - tasks.left),
          hitTargets: [...document.querySelectorAll("[data-sample]")].every(link => {
            const box = link.getBoundingClientRect();
            return box.height >= 44 && box.left >= panel.left && box.right <= panel.right;
          }),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          width: tasks.width,
          bottom: shortcuts.bottom,
          title: fontSize("h1"),
          sectionTitle: fontSize("#home-task-title"),
          taskText: fontSize(".task-card__desc"),
          referenceText: fontSize(".capability-card__desc"),
          shortcutTitle: fontSize(".hero-bento__copy strong"),
          referenceTitle: fontSize(".capability-item__title"),
          heroHeight: rect(".home-hero").height,
        };
      });
      expect(layout.gap).toBeGreaterThanOrEqual(-1);
      expect(layout.centerOffset).toBeLessThan(1);
      expect(layout.hitTargets).toBe(true);
      if (width < 761) expect(layout.panelWidth).toBeGreaterThan(layout.width);
      else expect(layout.alignment).toBeLessThan(2);
      expect(layout.overflow).toBeLessThanOrEqual(1);
      if (width >= 1440) {
        expect(layout.bottom).toBeLessThan(height);
        expect(layout.heroHeight).toBeLessThan(640);
        expect(layout.title / layout.sectionTitle).toBeGreaterThan(1.5);
        expect(layout.title / layout.sectionTitle).toBeLessThan(2);
        expect(layout.taskText).toBe(layout.referenceText);
        expect(layout.shortcutTitle).toBeLessThanOrEqual(layout.referenceTitle);
      }
      if (width >= 1600) {
        expect(layout.headerOffset).toBeLessThan(1);
        expect(layout.panelWidth).toBeGreaterThanOrEqual(width - 18);
        expect(layout.width).toBeGreaterThan(width * 0.91);
        expect(layout.width).toBeLessThan(width * 0.96);
      }
    }
  });

  test(`${locale} homepage grids keep their responsive column counts without overflow`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);
    for (const [width, expected] of [
      [390, { task: 1, capability: 1, explore: 1, product: 1, learning: 1 }],
      [854, { task: 2, capability: 1, explore: 2, product: 2, learning: 2 }],
      [1440, { task: 3, capability: 3, explore: 2, product: 2, learning: 4 }],
      [2048, { task: 3, capability: 3, explore: 3, product: 3, learning: 4 }],
      [3840, { task: 6, capability: 3, explore: 3, product: 3, learning: 4 }],
    ] as const) {
      await browser.setViewport({ width, height: 900 });
      const layout = await browser.evaluate(() => {
        const columns = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(" ").length;
        return {
          task: columns(".task-grid"),
          capability: columns(".capability-list"),
          explore: columns(".home-explore-grid"),
          product: columns(".home-product-links__list"),
          learning: columns(".home-learning-grid"),
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      const { pageWidth, viewportWidth, ...counts } = layout;
      expect(counts).toEqual(expected);
      expect(pageWidth).toBeLessThanOrEqual(viewportWidth + 1);
    }
  });

  test(`${locale} homepage product sites have their own section with a shared level-two heading`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);

    const productSection = browser.locator(".home-product-sites");
    await expect(productSection).toBeVisible();
    await expect(browser.locator(".home-product-sites h2#home-product-links-title"))
      .toHaveText(locale === "zh-cn" ? "产品官网" : "Product sites");
    await expect(browser.locator(".home-product-sites .home-product-link")).toHaveCount(2);
    await expect(browser.locator(".home-explore-hub .home-product-link")).toHaveCount(0);

    const productDescriptions = await browser.locator(".home-product-link__copy small").allTextContents();
    expect(productDescriptions).toHaveLength(2);
    expect(productDescriptions.every((description) => description.trim().length > 40)).toBe(true);

    const productCardStyle = await browser.evaluate(() => {
      const card = document.querySelector(".home-product-link")!;
      const copy = card.querySelector(".home-product-link__copy")!;
      const description = copy.querySelector("small")!;
      return {
        textAlign: getComputedStyle(copy).textAlign,
        descriptionFontSize: Number.parseFloat(getComputedStyle(description).fontSize),
        icons: document.querySelectorAll(".home-product-link__icon").length,
      };
    });
    expect(productCardStyle.textAlign).toBe("start");
    expect(productCardStyle.descriptionFontSize).toBeLessThan(16);
    expect(productCardStyle.icons).toBe(2);

    const articleColumns = await browser.evaluate(() =>
      getComputedStyle(document.querySelector(".home-post-list")!).gridTemplateColumns.split(" ").length,
    );
    expect(articleColumns).toBe(1);
  });

  test(`${locale} homepage shows article dates and tags, and explore card counts`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);

    await expect(browser.locator(".home-post-item time")).toHaveCount(4);
    await expect(browser.locator(".home-post-item__tags")).toHaveCount(4);
    await expect(browser.locator(".home-post-item__tags").first()).toBeVisible();

    const dates = await browser.locator(".home-post-item time").allTextContents();
    const datePattern = locale === "zh-cn" ? /^\d{4}年\d{1,2}月\d{1,2}日$/ : /^[A-Z][a-z]{2,} \d{1,2}, \d{4}$/;
    expect(dates.every((date) => datePattern.test(date.trim()))).toBe(true);

    await expect(browser.locator(".home-explore-grid .home-card__chip")).toHaveCount(4);
    const meta = await browser.locator(".home-explore-grid .home-card__meta").allTextContents();
    expect(meta).toHaveLength(4);
    expect(meta.every((value) => /\d/.test(value))).toBe(true);
  });

  test(`${locale} homepage places all learning plans after the main content`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);

    await expect(browser.locator(".home-learning-resources")).toBeVisible();
    await expect(browser.locator(".home-learning-card")).toHaveCount(4);
    await expect(browser.locator(".home-learning-resources .home-section-heading__eyebrow")).toHaveCount(1);

    const sectionHeadingStyles = await browser.evaluate(() => {
      const stylesFor = (selector: string) => {
        const style = getComputedStyle(document.querySelector(selector)!);
        return [style.fontFamily, style.fontSize, style.fontWeight, style.lineHeight];
      };
      return {
        learning: stylesFor(".home-learning-resources .home-band__title"),
        latestPosts: stylesFor(".home-latest-posts .home-band__title"),
      };
    });
    expect(sectionHeadingStyles.learning).toEqual(sectionHeadingStyles.latestPosts);

    const cardHierarchy = await browser.evaluate(() => ({
      sectionTitle: Number.parseFloat(getComputedStyle(document.querySelector(".home-learning-resources .home-band__title")!).fontSize),
      learningTitle: Number.parseFloat(getComputedStyle(document.querySelector(".home-learning-card h3")!).fontSize),
      exploreTitle: Number.parseFloat(getComputedStyle(document.querySelector(".home-explore-grid .home-card__title")!).fontSize),
    }));
    expect(cardHierarchy.sectionTitle).toBeGreaterThan(cardHierarchy.exploreTitle);
    expect(cardHierarchy.exploreTitle).toBeGreaterThan(cardHierarchy.learningTitle);

    const learningSectionIsLast = await browser.evaluate(() => {
      const home = document.querySelector(".home-page");
      const lastSection = Array.from(home?.children ?? []).filter((child) => child.tagName === "SECTION").at(-1);
      return lastSection?.classList.contains("home-learning-resources") ?? false;
    });
    expect(learningSectionIsLast).toBe(true);

    const titles = await browser.locator(".home-learning-card h3").allTextContents();
    expect(titles).toEqual(locale === "zh-cn"
      ? ["AI Agent 学习", "英语学习", "Playwright学习", "DeepSeek 学习计划"]
      : ["AI Agent Learning", "English Learning", "Playwright Learning", "DeepSeek Learning Plan"]);

    const learningCards = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".home-learning-card"), (card) => ({
        href: (card as HTMLAnchorElement).getAttribute("href"),
        target: (card as HTMLAnchorElement).target,
        description: card.querySelector(".home-learning-card__description")?.textContent?.trim(),
      })),
    );
    expect(learningCards.map(({ href }) => href)).toEqual([
      "https://ai-agent-30-day-learning-plan.inaodeng.com/",
      "https://30-day-qa-english-learning-plan.inaodeng.com/",
      "https://30-day-qa-playwright-learning-plan.inaodeng.com/",
      "https://30-day-qa-deepseek-learning-plan.inaodeng.com/",
    ]);
    expect(learningCards.every(({ target, description }) => target === "_blank" && Boolean(description))).toBe(true);
  });

  test(`${locale} homepage hero badge and spotlight adapt to viewport and pointer`, async ({ app, browser }) => {
    await browser.setViewport({ width: 1440, height: 900 });
    await app.open(`/${locale}/`);

    await expect(browser.locator(".home-hero__badge-long")).toBeVisible();
    await expect(browser.locator(".home-hero__badge-short")).toBeHidden();

    // 指针在首屏移动时更新光晕位置；纯装饰，不改变内容。
    await browser.mouse.move(720, 300);
    await expect.poll(() =>
      browser.evaluate(() => document.querySelector<HTMLElement>(".home-hero")?.style.getPropertyValue("--mx") ?? ""),
    ).not.toBe("");

    // 悬停同样推动信号条；键盘焦点路径由下一条用例覆盖。
    const readIndicator = () => browser.evaluate(() =>
      getComputedStyle(document.querySelector("[data-bento-indicator]")!).transform,
    );
    const beforeHover = await readIndicator();
    await browser.locator("[data-bento-item]").nth(2).hover();
    await expect.poll(readIndicator).not.toBe(beforeHover);

    await browser.setViewport({ width: 390, height: 844 });
    await app.open(`/${locale}/`);
    await expect(browser.locator(".home-hero__badge-short")).toBeVisible();
    await expect(browser.locator(".home-hero__badge-long")).toBeHidden();
    await expect(browser.locator(".hero-bento__track")).toBeHidden();

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(`/${locale}/`);
    await browser.mouse.move(180, 260);
    // 等两帧，确保任何 requestAnimationFrame 回调都已执行。
    await browser.evaluate(() => new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    }));
    const spotlight = await browser.evaluate(() =>
      document.querySelector<HTMLElement>(".home-hero")?.style.getPropertyValue("--mx") ?? "",
    );
    expect(spotlight).toBe("");
  });

  test(`${locale} homepage keeps the canvas and surface hierarchy in light and dark themes`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);

    const readSurfaces = () => browser.evaluate(() => {
      const backgroundColor = (selector: string) =>
        getComputedStyle(document.querySelector(selector)!).backgroundColor;
      return {
        theme: document.documentElement.dataset.theme,
        hero: backgroundColor(".home-hero"),
        latest: backgroundColor(".home-latest-posts"),
        explore: backgroundColor(".home-explore-hub"),
        product: backgroundColor(".home-product-sites"),
        inkTile: backgroundColor('[data-product-tone="ink"] .home-product-link__icon'),
        cardBorder: getComputedStyle(document.querySelector(".home-card")!).borderTopColor,
      };
    });

    const light = await readSurfaces();
    expect(light).toMatchObject({
      theme: "light",
      hero: "rgb(247, 249, 248)",
      latest: "rgb(255, 255, 255)",
      explore: "rgb(247, 249, 248)",
      product: "rgb(255, 255, 255)",
      inkTile: "rgb(17, 44, 48)",
      cardBorder: "rgb(220, 230, 228)",
    });

    await browser.addInitScript(() => localStorage.setItem("themePreference", "dark"));
    await app.open(`/${locale}/`);
    await expect(browser.locator("html")).toHaveAttribute("data-theme", "dark");
    const dark = await readSurfaces();
    expect(dark).toMatchObject({
      theme: "dark",
      hero: "rgb(12, 29, 32)",
      latest: "rgb(20, 43, 46)",
      explore: "rgb(12, 29, 32)",
      product: "rgb(20, 43, 46)",
      inkTile: "rgb(243, 252, 250)",
      cardBorder: "rgb(48, 73, 76)",
    });
  });
}

test("homepage hero paths and task cards remain reachable by keyboard", async ({ app, browser }) => {
  await app.open("/zh-cn/");

  const firstBento = browser.locator("[data-bento-item]").first();
  await firstBento.focus();
  await expect(firstBento).toBeFocused();
  await firstBento.press("Enter");
  await expect(browser).toHaveURL(/\/zh-cn\/qaskills\/?$/);

  await app.open("/zh-cn/");
  const startTask = browser.locator(".task-card__cta").first();
  await startTask.focus();
  await expect(startTask).toBeFocused();
  await startTask.press("Enter");
  await expect(browser).toHaveURL(/\/zh-cn\/qaskills\/requirements-analysis\/?$/);
});
