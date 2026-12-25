import { test } from "@e2e-dev/web";
import { expect } from "e2e";

const locales = ["zh-cn", "en"] as const;

const copyFor = (locale: (typeof locales)[number]) => locale === "zh-cn"
  ? {
      emailCopied: "已复制邮箱",
      emailFailed: "复制失败，请手动复制",
      cliCopied: "已复制",
      filterStatus: "显示 1 个技术分类",
    }
  : {
      emailCopied: "Email copied",
      emailFailed: "Copy failed, copy manually",
      cliCopied: "Copied",
      filterStatus: "Showing 1 of 4 categories",
    };

for (const locale of locales) {
  const copy = copyFor(locale);
  const path = `/${locale}/about/`;

  test(`${locale} about shows all sections in reading order`, async ({ app, browser, screen }) => {
    await app.open(path);
    await expect(screen.getByRole("heading", { level: 1, name: /naodeng/ })).toBeVisible();
    await expect(browser.locator(".role")).toContainText(locale === "zh-cn" ? "软件测试同学" : "Software Testing Students");
    await expect(browser.locator(".stage img")).toBeVisible();
    await expect(browser.locator(".about-actions [data-copy]")).toHaveCount(1);
    await expect(browser.locator(".about-actions a")).toHaveCount(2);
    expect(await browser.evaluate(() => Array.from(document.querySelectorAll(".pane"), section =>
      section.clientHeight ? section.id : "hidden"
    ))).toEqual(["projects", "writing", "tools", "principles"]);
    await expect(browser.locator(".principle-card")).toHaveCount(3);
    await expect(browser.locator(".principle-card__label")).toHaveCount(3);
    await expect(browser.locator(".tech-card")).toHaveCount(4);
    await expect(browser.locator(".work")).toHaveCount(3);
    await expect(browser.locator(".work .note")).toHaveCount(3);
    await expect(browser.locator(".reach a")).toHaveCount(3);
  });

  test(`${locale} about desk and navigation jump to the matching content`, async ({ app, browser }) => {
    await app.open(path);
    for (const [selector, id] of [[".books", "writing"], [".monitor", "projects"], ['.switches a[href="#tools"]', "tools"], ['.switches a[href="#principles"]', "principles"]]) {
      await browser.locator(selector).click();
      await expect(browser.locator(`.switches a[href="#${id}"]`)).toHaveAttribute("aria-current", "location");
      expect(await browser.evaluate(() => location.hash)).toBe("#" + id);
    }
  });

  test(`${locale} about project, article and contact destinations keep their locale`, async ({ app, browser }) => {
    await app.open(path);
    const hrefs = (selector: string) => browser.evaluate((css) =>
      Array.from(document.querySelectorAll(css), link => link.getAttribute("href")), selector);
    expect(await hrefs(".actions a")).toEqual(["qaskills", "dsh-qa", "prompts"].map(dir => `/${locale}/${dir}/`));
    expect(await hrefs(".work .source")).toEqual(["awesome-qa-skills", "dsh-qa", "awesome-qa-prompt"].map(repo => "https://github.com/naodeng/" + repo));
    expect(await hrefs(".toolbar .all")).toEqual([`/${locale}/projects/`]);
    expect(await hrefs(".about-actions a")).toEqual(["https://github.com/naodeng", "https://x.com/inaodeng"]);
    expect(await hrefs(".reach a")).toEqual(["mailto:dengnao@gmail.com", "https://x.com/inaodeng", `/${locale}/sponsor/`]);
    expect(await hrefs(".mug")).toEqual([`/${locale}/sponsor/`]);
    for (const link of await hrefs(".note,.post,.recent a")) expect(link).toMatch(new RegExp(`^/${locale}/blog/`));
  });

  test(`${locale} about writing archive counts published articles and supports keyboard selection`, async ({ app, browser }) => {
    await app.open(path);
    const years = await browser.evaluate(() => Array.from(document.querySelectorAll("[data-year]"), button => ({
      year: button.getAttribute("data-year"), count: Number(button.querySelector("b")?.textContent),
    })));
    expect(years.length).toBeGreaterThan(1);
    const total = years.reduce((sum, entry) => sum + entry.count, 0);
    await expect(browser.locator("#writing .all")).toContainText(String(total));
    for (const { year, count } of years) {
      const button = browser.locator(`[data-year="${year}"]`);
      await button.focus();
      await button.press("Enter");
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(browser.locator(".chart [aria-pressed=true]")).toHaveCount(1);
      await expect(browser.locator(".stories > div:not([hidden])")).toHaveCount(1);
      await expect(browser.locator(`#year-${year} time[datetime^="${year}-"]`)).toHaveCount(Math.min(count, 4));
    }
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

    const cli = browser.locator('[data-copy="npx dsh-qa init"]');
    await expect(cli).toHaveAccessibleName(
      locale === "zh-cn" ? "复制命令 npx dsh-qa init" : "Copy command npx dsh-qa init",
    );
    await cli.click();
    await expect(browser.locator('[data-copy="npx dsh-qa init"] [data-copy-label]')).toHaveText(copy.cliCopied);
    copied = await browser.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText ?? "");
    expect(copied).toBe("npx dsh-qa init");
    await browser.locator('[data-copy^="npx skills"]').click();
    expect(await browser.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText))
      .toBe("npx skills add naodeng/awesome-qa-skills");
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
    await browser.locator('[data-copy="npx dsh-qa init"]').click();
    await expect(browser.locator("[data-copy-status]")).toHaveText(locale === "zh-cn" ? "复制失败" : "Copy failed");
  });

  test(`${locale} about page grids adapt without horizontal overflow`, async ({ app, browser }) => {
    await app.open(path);
    for (const [width, expected] of [
      [320, { hero: 1, principles: 1, tech: 1, eco: 1, journal: 1 }],
      [390, { hero: 1, principles: 1, tech: 1, eco: 1, journal: 1 }],
      [768, { hero: 2, principles: 3, tech: 2, eco: 1, journal: 1 }],
      [1024, { hero: 2, principles: 3, tech: 2, eco: 3, journal: 2 }],
      [1440, { hero: 2, principles: 3, tech: 2, eco: 3, journal: 2 }],
      [2048, { hero: 2, principles: 3, tech: 2, eco: 3, journal: 2 }],
      [2560, { hero: 3, principles: 3, tech: 2, eco: 3, journal: 2 }],
      [3840, { hero: 3, principles: 3, tech: 2, eco: 3, journal: 2 }],
    ] as const) {
      await browser.setViewport({ width, height: 900 });
      const layout = await browser.evaluate(() => {
        const columns = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(" ").length;
        return {
          hero: columns(".intro"),
          principles: columns(".principles-grid"),
          tech: columns(".tech-grid"),
          eco: columns(".works"),
          journal: columns(".journal"),
          clipped: Array.from(document.querySelectorAll(".bio, .pane, .reach, .work, .switches, .chart, .stack-filters"))
            .filter(el => el.scrollWidth > el.clientWidth + 1)
            .map(el => el.className),
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      const { pageWidth, viewportWidth, clipped, ...counts } = layout;
      expect(clipped).toEqual([]);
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
        hero: backgroundColor(".portfolio"),
        card: backgroundColor(".principle-card"),
        cardBorder: getComputedStyle(document.querySelector(".principle-card")!).borderTopColor,
        activeFilter: backgroundColor('[data-stack-filter="all"]'),
        backdrop: getComputedStyle(document.querySelector(".about-hero")!).backdropFilter,
      };
    });

    const light = await readSurfaces();
    expect(light).toMatchObject({
      theme: "light",
      hero: "rgb(249, 250, 246)",
      card: "rgb(255, 255, 255)",
      cardBorder: "rgb(223, 228, 225)",
      activeFilter: "rgb(217, 244, 233)",
      backdrop: "none",
    });

    await browser.addInitScript(() => localStorage.setItem("themePreference", "dark"));
    await app.open(path);
    await expect(browser.locator("html")).toHaveAttribute("data-theme", "dark");
    const dark = await readSurfaces();
    expect(dark).toMatchObject({
      theme: "dark",
      hero: "rgb(13, 30, 33)",
      card: "rgb(26, 34, 38)",
      cardBorder: "rgb(52, 66, 71)",
      activeFilter: "rgb(28, 66, 61)",
    });

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(path);
    const motion = await browser.evaluate(() => ({
      guide: getComputedStyle(document.querySelector(".pin")!).animationName,
      filter: getComputedStyle(document.querySelector(".stack-filter")!).transitionDuration,
    }));
    expect(motion.guide).toBe("none");
    expect(motion.filter).toBe("0s");
  });
}
