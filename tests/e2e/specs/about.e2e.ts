import { test } from "@e2e-dev/web";
import { expect } from "e2e";

const locales = ["zh-cn", "en"] as const;

const copyFor = (locale: (typeof locales)[number]) => locale === "zh-cn"
  ? {
      role: "软件测试同学 主理人",
      quote: "质量分析师",
      h1: "naodeng",
      sections: ["关于我", "工程信念与写作原则", "技术栈与常用工具", "开源生态精选", "支持我", "联系我"],
      statArticleHeading: "原创工程笔记与实战复盘",
      statProjectHeading: "三大开源 QA 生态项目",
      statColumnHeading: "8 个持续更新的内容栏目",
      emailCopied: "已复制邮箱",
      emailFailed: "复制失败，请手动复制",
      cliCopied: "已复制",
      filterStatus: "显示 1 个技术分类",
    }
  : {
      role: "Maintainer of Software Testing Students",
      quote: "Quality Analyst",
      h1: "Nao Deng",
      sections: ["About Me", "Engineering beliefs and writing principles", "Tech stack and everyday tools", "Open-source ecosystem", "Support", "Connect"],
      statArticleHeading: "Original engineering notes and retros",
      statProjectHeading: "Three open-source QA projects",
      statColumnHeading: "Eight content pillars",
      emailCopied: "Email copied",
      emailFailed: "Copy failed, copy manually",
      cliCopied: "Copied",
      filterStatus: "Showing 1 of 4 categories",
    };

for (const locale of locales) {
  const copy = copyFor(locale);
  const path = `/${locale}/about/`;

  test(`${locale} about page keeps the dossier, sections, and entry points`, async ({ app, browser, screen }) => {
    await app.open(path);

    await expect(screen.getByRole("heading", { level: 1, name: copy.h1 })).toBeVisible();
    await expect(browser.locator(".about-role")).toContainText(copy.role);
    await expect(browser.locator(".about-quote")).toContainText(copy.quote);
    await expect(browser.locator(".about-actions [data-copy]")).toHaveCount(1);
    await expect(browser.locator(".about-actions a")).toHaveCount(2);

    const sectionTitles = await browser.locator(".about-body .about-section h2").allTextContents();
    expect(sectionTitles.map((title) => title.trim())).toEqual(copy.sections);

    await expect(browser.locator(".principle-card")).toHaveCount(3);
    await expect(browser.locator(".principle-card__label")).toHaveCount(3);
    await expect(browser.locator(".tech-card")).toHaveCount(4);
    await expect(browser.locator(".eco-card")).toHaveCount(3);
    await expect(browser.locator(".eco-badge")).toHaveCount(3);
    await expect(browser.locator(".contact-card")).toHaveCount(2);
    await expect(browser.locator(".about-prose")).toBeVisible();
  });

  test(`${locale} about page links keep working destinations and preserved content`, async ({ app, browser }) => {
    await app.open(path);

    const actionHrefs = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".about-actions a"), (link) => link.getAttribute("href")),
    );
    expect(actionHrefs).toEqual([`/${locale}/projects/`, `/${locale}/sponsor/`]);

    const ecoHrefs = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".eco-link"), (link) => link.getAttribute("href")),
    );
    expect(ecoHrefs).toEqual([`/${locale}/dsh-qa/`, `/${locale}/qaskills/`, `/${locale}/prompts/`]);
    await expect(browser.locator(".about-section__action")).toHaveAttribute("href", `/${locale}/projects/`);

    const socialHrefs = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".about-telemetry__socials a"), (link) => link.getAttribute("href")),
    );
    expect(socialHrefs).toEqual(["https://x.com/inaodeng", "https://github.com/naodeng"]);

    // 关于我正文继续保留原始链接与赞助入口。
    const proseLinks = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".about-prose a"), (link) => link.getAttribute("href")),
    );
    expect(proseLinks).toContain("https://github.com/naodeng/awesome-qa-skills");
    expect(proseLinks).toContain("https://github.com/naodeng/dsh-qa");
    expect(proseLinks).toContain("https://github.com/naodeng/awesome-qa-prompt");
    await expect(browser.locator(`a[href="https://inaodeng.com/${locale}/sponsor"]`)).toHaveCount(1);
  });

  test(`${locale} about telemetry switches details and reports real counts`, async ({ app, browser }) => {
    await app.open(path);

    const values = await browser.locator(".stat-tab__value").allTextContents();
    const numbers = values.map((value) => Number(value.trim()));
    expect(numbers).toHaveLength(3);
    expect(numbers[0]).toBeGreaterThan(0);
    expect(numbers[1]).toBe(3);
    expect(numbers[2]).toBe(8);
    await expect(browser.locator('[data-stat-value="articles"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator("[data-stat-heading]")).toHaveText(copy.statArticleHeading);

    await browser.locator('[data-stat-value="projects"]').click();
    await expect(browser.locator('[data-stat-value="projects"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator('[data-stat-value="articles"]')).toHaveAttribute("aria-pressed", "false");
    await expect(browser.locator("[data-stat-heading]")).toHaveText(copy.statProjectHeading);
    await expect(browser.locator("[data-stat-summary]")).toContainText("dsh-qa");

    const columns = browser.locator('[data-stat-value="columns"]');
    await columns.focus();
    await columns.press("Enter");
    await expect(columns).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator("[data-stat-heading]")).toHaveText(copy.statColumnHeading);
  });

  test(`${locale} about tech filters narrow the stack and restore it`, async ({ app, browser }) => {
    await app.open(path);

    const visibleCards = () => browser.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>(".tech-card")).filter((card) => !card.hidden).length,
    );

    await expect(browser.locator(".stack-filter")).toHaveCount(4);
    expect(await visibleCards()).toBe(4);

    await browser.locator('[data-stack-filter="e2e"]').click();
    await expect(browser.locator('[data-stack-filter="e2e"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator('[data-stack-filter="all"]')).toHaveAttribute("aria-pressed", "false");
    expect(await visibleCards()).toBe(1);
    await expect(browser.locator("[data-stack-status]")).toHaveText(copy.filterStatus);

    await browser.locator('[data-stack-filter="api"]').click();
    expect(await visibleCards()).toBe(1);
    await browser.locator('[data-stack-filter="lang"]').click();
    expect(await visibleCards()).toBe(2);
    await browser.locator('[data-stack-filter="all"]').click();
    expect(await visibleCards()).toBe(4);
  });

  test(`${locale} about copy buttons report clipboard results`, async ({ app, browser }) => {
    await browser.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: (text: string) => {
            (window as unknown as { __copiedText?: string }).__copiedText = text;
            return Promise.resolve();
          },
        },
      });
    });
    await app.open(path);

    const email = browser.locator(".about-actions [data-copy]");
    await email.click();
    await expect(browser.locator(".about-actions [data-copy-label]")).toHaveText(copy.emailCopied);
    await expect(browser.locator("[data-copy-status]")).toHaveText(copy.emailCopied);
    let copied = await browser.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText ?? "");
    expect(copied).toBe("dengnao@gmail.com");

    const cli = browser.locator(".eco-cli").first();
    await expect(cli).toHaveAccessibleName(
      locale === "zh-cn" ? "复制命令 npx dsh-qa init" : "Copy command npx dsh-qa init",
    );
    await cli.click();
    await expect(cli).toHaveText(copy.cliCopied);
    copied = await browser.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText ?? "");
    expect(copied).toBe("npx dsh-qa init");
  });

  test(`${locale} about copy buttons fail safely when the clipboard is blocked`, async ({ app, browser }) => {
    await browser.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
      });
      Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });
    });
    await app.open(path);

    const email = browser.locator(".about-actions [data-copy]");
    await email.click();
    await expect(browser.locator(".about-actions [data-copy-label]")).toHaveText(copy.emailFailed);
    await expect(browser.locator("[data-copy-status]")).toHaveText(copy.emailFailed);
  });

  test(`${locale} about page grids adapt without horizontal overflow`, async ({ app, browser }) => {
    await app.open(path);
    for (const [width, expected] of [
      [390, { hero: 1, principles: 1, tech: 1, eco: 1, contact: 1 }],
      [768, { hero: 1, principles: 3, tech: 2, eco: 2, contact: 2 }],
      [1024, { hero: 12, principles: 3, tech: 2, eco: 3, contact: 2 }],
      [1440, { hero: 12, principles: 3, tech: 2, eco: 3, contact: 2 }],
      [2048, { hero: 12, principles: 3, tech: 2, eco: 3, contact: 2 }],
    ] as const) {
      await browser.setViewport({ width, height: 900 });
      const layout = await browser.evaluate(() => {
        const columns = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(" ").length;
        return {
          hero: columns(".about-hero__grid"),
          principles: columns(".principles-grid"),
          tech: columns(".tech-grid"),
          eco: columns(".eco-grid"),
          contact: columns(".contact-grid"),
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      const { pageWidth, viewportWidth, ...counts } = layout;
      expect(counts).toEqual(expected);
      expect(pageWidth).toBeLessThanOrEqual(viewportWidth + 1);
    }
  });

  test(`${locale} about page theming and motion feedback follow the site system`, async ({ app, browser }) => {
    await app.open(path);
    const readSurfaces = () => browser.evaluate(() => {
      const backgroundColor = (selector: string) =>
        getComputedStyle(document.querySelector(selector)!).backgroundColor;
      return {
        theme: document.documentElement.dataset.theme,
        hero: backgroundColor(".about-hero"),
        card: backgroundColor(".principle-card"),
        cardBorder: getComputedStyle(document.querySelector(".principle-card")!).borderTopColor,
        activeFilter: backgroundColor('[data-stack-filter="all"]'),
        backdrop: getComputedStyle(document.querySelector(".about-hero")!).backdropFilter,
      };
    });

    const light = await readSurfaces();
    expect(light).toMatchObject({
      theme: "light",
      hero: "rgb(250, 249, 246)",
      card: "rgb(255, 255, 255)",
      cardBorder: "rgb(223, 228, 225)",
      activeFilter: "rgb(23, 107, 117)",
      backdrop: "none",
    });

    await browser.addInitScript(() => localStorage.setItem("themePreference", "dark"));
    await app.open(path);
    await expect(browser.locator("html")).toHaveAttribute("data-theme", "dark");
    const dark = await readSurfaces();
    expect(dark).toMatchObject({
      theme: "dark",
      hero: "rgb(19, 25, 28)",
      card: "rgb(26, 34, 38)",
      cardBorder: "rgb(52, 66, 71)",
      activeFilter: "rgb(18, 204, 216)",
    });

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(path);
    const motion = await browser.evaluate(() => ({
      guide: getComputedStyle(document.querySelector(".about-eyebrow__rule")!).animationName,
      filter: getComputedStyle(document.querySelector(".stack-filter")!).transitionDuration,
    }));
    expect(motion.guide).toBe("none");
    expect(motion.filter).toBe("0s");
  });
}
