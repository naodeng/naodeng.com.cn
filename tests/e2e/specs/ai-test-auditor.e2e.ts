import { test } from "@e2e-dev/web";
import { expect } from "e2e";

for (const locale of ["en", "zh-cn"] as const) {
  const nearest = (zh: string, en: string) => locale === "zh-cn" ? zh : en;

  test(`${locale} AI Test Auditor presents its hero metrics, benchmark, and capability map`, async ({ app, browser, screen }) => {
    await app.open(`/${locale}/ai-test-auditor/`);

    await expect(screen.getByRole("main")).toBeVisible();
    await expect(browser.locator("[data-ai-test-auditor-page]")).toBeVisible();
    await expect(screen.getByRole("heading", { level: 1 })).toHaveText("AI Test Auditor");

    await expect(browser.locator(".auditor-badge")).toContainText("v1.2.1");
    await expect(browser.locator(".auditor-actions a")).toHaveCount(2);
    await expect(browser.locator(".auditor-actions a").nth(0)).toHaveAttribute("href", "#install-cli");
    await expect(browser.locator(".auditor-actions a").nth(1)).toHaveAttribute("href", "https://github.com/naodeng/ai-test-auditor");
    const metricValues = await browser.locator(".auditor-metric strong").allTextContents();
    expect(metricValues.map((value) => Number(value.trim()))).toEqual([5, 2, 2, 1]);

    await expect(browser.locator("[data-report-filter]")).toHaveCount(3);
    await expect(browser.locator("[data-finding-card]")).toHaveCount(4);
    await expect(browser.locator("[data-finding-card] pre code")).toHaveCount(4);
    await expect(browser.locator(".install-card")).toHaveCount(2);
    await expect(browser.locator("[data-copy-command]")).toHaveCount(5);
    await expect(browser.locator("[data-auditor-feature]")).toHaveCount(4);
    await expect(browser.locator(".rule-card")).toHaveCount(3);
    await expect(browser.locator(".rule-card .status.fake")).toHaveCount(1);
    await expect(browser.locator(".rule-card .status.weak")).toHaveCount(1);
    await expect(browser.locator(".rule-card .status.unassessed")).toHaveCount(1);

    await expect(browser.locator(".release-meta strong")).toHaveText("v1.2.1");
    await expect(browser.locator("[data-auditor-release-history]")).toBeVisible();
    await expect(browser.locator(".ecosystem-links a")).toHaveCount(4);
    await expect(browser.locator(".license-note a")).toBeVisible();
    const tag = nearest("AI 测试", "AI Testing");
    const articles = browser.locator('.ecosystem-links a[href*="/tags/"]');
    await expect(articles).toHaveCount(1);
    expect(decodeURIComponent((await articles.getAttribute("href"))!)).toBe(`/${locale}/tags/${tag}/`);
    await articles.click();
    await expect(browser.locator("main h1")).toContainText(tag);
  });

  test(`${locale} AI Test Auditor filters the benchmark findings and updates its status`, async ({ app, browser }) => {
    await app.open(`/${locale}/ai-test-auditor/`);

    const cards = browser.locator("[data-finding-card]");
    const visibleCount = () => browser.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-finding-card]")).filter((card) => !card.hidden).length,
    );
    const status = browser.locator("[data-report-status]");

    expect(await visibleCount()).toBe(4);
    await browser.locator('[data-report-filter="fake"]').click();
    await expect(browser.locator('[data-report-filter="fake"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator('[data-report-filter="all"]')).toHaveAttribute("aria-pressed", "false");
    expect(await visibleCount()).toBe(2);
    await expect(status).toHaveText(nearest("显示 2 / 4 条发现", "Showing 2 of 4 findings"));

    await browser.locator('[data-report-filter="weak"]').click();
    expect(await visibleCount()).toBe(2);
    await expect(status).toHaveText(nearest("显示 2 / 4 条发现", "Showing 2 of 4 findings"));

    await browser.locator('[data-report-filter="all"]').click();
    expect(await visibleCount()).toBe(4);
    await expect(status).toHaveText(nearest("显示 4 / 4 条发现", "Showing 4 of 4 findings"));
    await expect(cards.first()).toBeVisible();
  });

  test(`${locale} AI Test Auditor install commands copy correctly and fail safely`, async ({ app, browser }) => {
    await browser.addInitScript(() => {
      const state = window as Window & { __copied?: string };
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (text: string) => { state.__copied = text; } },
      });
    });
    await app.open(`/${locale}/ai-test-auditor/`);

    const buttons = browser.locator("[data-copy-command]");
    const firstCommand = (await browser.locator(".install-card code").first().textContent())?.trim();
    await buttons.first().click();
    await expect(browser.locator("[data-copy-command] [data-copy-label]").first()).toHaveText(nearest("已复制", "Copied"));
    const state = await browser.evaluate(() =>
      document.querySelector("[data-copy-command]")?.closest("[data-copy-state]")?.getAttribute("data-copy-state") ?? "",
    );
    expect(state).toBe("copied");
    const copied = await browser.evaluate(() => (window as Window & { __copied?: string }).__copied ?? "");
    expect(copied).toBe(firstCommand);

    await browser.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
      });
    });
    await buttons.nth(1).click();
    await expect(browser.locator("[data-copy-command] [data-copy-label]").nth(1))
      .toHaveText(nearest("复制失败，请手动选择命令", "Copy unavailable; select the command manually"));
    const failed = await browser.evaluate(() => {
      const button = document.querySelectorAll("[data-copy-command]")[1];
      return button?.closest("[data-copy-state]")?.getAttribute("data-copy-state") ?? "";
    });
    expect(failed).toBe("failed");
  });

  test(`${locale} AI Test Auditor release history, headings, and localized route stay operable`, async ({ app, browser }) => {
    await app.open(`/${locale}/ai-test-auditor/`);

    await expect(browser.locator(".section h2")).toHaveCount(4);
    await expect(browser.locator("#ecosystem-title"))
      .toHaveText(nearest("探索 QA 生态与版本变更", "Explore the QA ecosystem and releases"));

    const history = browser.locator("[data-auditor-release-history]");
    await expect(history).not.toHaveAttribute("open");
    const historySummary = browser.locator("[data-auditor-release-history] > summary");
    await historySummary.focus();
    const historyFocus = await browser.evaluate(() => {
      const node = document.querySelector("[data-auditor-release-history] > summary");
      if (!node) return null;
      const style = getComputedStyle(node);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(historyFocus?.outlineStyle).toBe("solid");
    expect(historyFocus?.outlineWidth).toBe("2px");
    await historySummary.click();
    await expect(history).toHaveAttribute("open");
    const firstNote = browser.locator("[data-auditor-release-history] [data-release-note]").first();
    await expect(firstNote).toBeVisible();
    await browser.locator("[data-auditor-release-history] [data-release-note] > summary").first().click();
    await expect(browser.locator("[data-auditor-release-history] [data-release-note] ul").first()).toBeVisible();
    await expect(browser.locator("[data-auditor-release-history] [data-release-note] a[href^='http']").first()).toBeVisible();

    await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}/ai-test-auditor/?$`));
    const otherLocale = locale === "en" ? "zh-cn" : "en";
    await browser.locator("header [data-locale-trigger]").click();
    await expect(browser.locator(`header [data-locale-option][data-lang="${otherLocale}"]`)).toHaveAttribute(
      "href",
      `/${otherLocale}/ai-test-auditor/`,
    );
  });

  test(`${locale} AI Test Auditor grids adapt without horizontal overflow`, async ({ app, browser }) => {
    await app.open(`/${locale}/ai-test-auditor/`);
    for (const [width, expected] of [
      [390, { metrics: 2, findings: 1, install: 1, rules: 1, capabilities: 1 }],
      [700, { metrics: 4, findings: 2, install: 2, rules: 3, capabilities: 1 }],
      [1024, { metrics: 4, findings: 2, install: 2, rules: 3, capabilities: 2 }],
      [1440, { metrics: 4, findings: 2, install: 2, rules: 3, capabilities: 2 }],
      [2048, { metrics: 4, findings: 2, install: 2, rules: 3, capabilities: 2 }],
    ] as const) {
      await browser.setViewport({ width, height: 900 });
      const layout = await browser.evaluate(() => {
        const tracks = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(" ").length;
        return {
          metrics: tracks(".auditor-metrics"),
          findings: tracks(".finding-grid"),
          install: tracks(".install-grid"),
          rules: tracks(".rule-grid"),
          capabilities: tracks(".capability-grid"),
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      const { pageWidth, viewportWidth, ...counts } = layout;
      expect(counts).toEqual(expected);
      expect(pageWidth).toBeLessThanOrEqual(viewportWidth + 1);
    }

    await browser.setViewport({ width: 375, height: 844 });
    await app.open(`/${locale}/ai-test-auditor/`);
    await expect(browser.locator("[data-copy-command]").first()).toBeVisible();
    expect(await browser.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    )).toBe(true);
  });

  test(`${locale} AI Test Auditor theming and motion follow the site system`, async ({ app, browser }) => {
    await app.open(`/${locale}/ai-test-auditor/`);
    const readSurfaces = () => browser.evaluate(() => {
      const color = (selector: string) => getComputedStyle(document.querySelector(selector)!).backgroundColor;
      return {
        theme: document.documentElement.dataset.theme,
        hero: color(".auditor-hero"),
        benchmark: color("#benchmark"),
        install: color(".auditor-band--canvas"),
        activeFilter: color('[data-report-filter="all"]'),
        backdrop: getComputedStyle(document.querySelector(".auditor-hero")!).backdropFilter,
      };
    });

    const light = await readSurfaces();
    expect(light).toMatchObject({
      theme: "light",
      hero: "rgb(250, 249, 246)",
      benchmark: "rgb(255, 255, 255)",
      install: "rgb(250, 249, 246)",
      activeFilter: "rgb(23, 107, 117)",
      backdrop: "none",
    });

    await browser.addInitScript(() => localStorage.setItem("themePreference", "dark"));
    await app.open(`/${locale}/ai-test-auditor/`);
    await expect(browser.locator("html")).toHaveAttribute("data-theme", "dark");
    const dark = await readSurfaces();
    expect(dark).toMatchObject({
      theme: "dark",
      hero: "rgb(19, 25, 28)",
      benchmark: "rgb(26, 34, 38)",
      install: "rgb(19, 25, 28)",
      activeFilter: "rgb(18, 204, 216)",
    });

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(`/${locale}/ai-test-auditor/`);
    const motion = await browser.evaluate(() => ({
      filter: getComputedStyle(document.querySelector("[data-report-filter]")!).transitionDuration,
      button: getComputedStyle(document.querySelector(".auditor-btn")!).transitionDuration,
    }));
    expect(motion.filter).toBe("0s");
    expect(motion.button).toBe("0s");
  });
}
