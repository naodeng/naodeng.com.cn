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
    const multiTaskHrefs = await browser.evaluate(() =>
      Array.from(document.querySelectorAll("[data-home-task='test-cases'] .task-card__links a"), (link) => link.getAttribute("href")),
    );
    expect(multiTaskHrefs).toEqual([
      `/${locale}/qaskills/test-case-writing/`,
      `/${locale}/qaskills/test-case-reviewer/`,
    ]);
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
    await expect(browser.locator(".hero-bento__track")).toHaveAttribute("aria-hidden", "true");

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(`/${locale}/`);
    const motion = await browser.evaluate(() => ({
      guide: getComputedStyle(document.querySelector(".home-hero__guide")!).animationName,
      trace: getComputedStyle(document.querySelector(".home-hero__trace-run")!).animationName,
      indicator: getComputedStyle(document.querySelector("[data-bento-indicator]")!).transitionDuration,
    }));
    expect(motion.guide).toBe("none");
    expect(motion.trace).toBe("none");
    expect(motion.indicator).toBe("0s");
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

  test(`${locale} homepage grids keep their responsive column counts without overflow`, async ({ app, browser }) => {
    await app.open(`/${locale}/`);
    for (const [width, expected] of [
      [390, { task: 1, capability: 1, explore: 1, product: 1, learning: 1 }],
      [854, { task: 2, capability: 1, explore: 2, product: 2, learning: 2 }],
      [1440, { task: 2, capability: 3, explore: 2, product: 2, learning: 4 }],
      [2048, { task: 3, capability: 3, explore: 3, product: 3, learning: 4 }],
      [3840, { task: 3, capability: 3, explore: 3, product: 3, learning: 4 }],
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
}

test("homepage hero paths and cards remain reachable by keyboard", async ({ app, browser }) => {
  await app.open("/zh-cn/");

  const firstBento = browser.locator("[data-bento-item]").first();
  await firstBento.focus();
  await expect(firstBento).toBeFocused();
  await firstBento.press("Enter");
  await expect(browser).toHaveURL(/\/zh-cn\/qaskills\/?$/);
});
