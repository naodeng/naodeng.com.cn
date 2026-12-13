import { test } from "@e2e-dev/web";
import { expect } from "e2e";

for (const locale of ["en", "zh-cn"] as const) {
  const latestVersion = "v0.8.1";
  const copiedLabel = locale === "zh-cn" ? "已复制" : "Copied";
  const copyFailedLabel = locale === "zh-cn"
    ? "复制失败，请手动选择命令"
    : "Copy unavailable; select the command manually";

  test(`${locale} dsh-qa page presents the flagship hero, install modes, and release`, async ({ app, browser, screen }) => {
    await app.open(`/${locale}/dsh-qa/`);

    await expect(screen.getByRole("main")).toBeVisible();
    await expect(browser.locator("[data-dsh-qa-page]")).toBeVisible();
    await expect(screen.getByRole("heading", { level: 1 })).toContainText("dsh-qa");
    await expect(browser.locator("[data-dsh-qa-action]")).toHaveCount(3);
    await expect(browser.locator("[data-dsh-qa-action]").nth(0)).toHaveAttribute("href", "#install-plugin");
    await expect(browser.locator("[data-dsh-qa-action]").nth(1)).toHaveAttribute("href", "https://github.com/naodeng/dsh-qa");
    await expect(browser.locator("[data-dsh-qa-action]").nth(2)).toHaveAttribute("href", "#workbench-stage");

    const badge = browser.locator("[data-dsh-qa-latest-release]");
    await expect(badge).toContainText(latestVersion);
    await expect(badge).toHaveAttribute("href", new RegExp(`/releases/tag/${latestVersion}/?$`));

    await expect(browser.locator("[data-stage-tab]")).toHaveCount(6);
    await expect(browser.locator("[data-stage-panel]")).toHaveCount(6);
    await expect(browser.locator("[data-dsh-qa-showcase]")).toHaveCount(6);
    await expect(browser.locator("[data-zoom-src]")).toHaveCount(6);
    await expect(browser.locator("[data-stage-tab]").first()).toHaveAttribute("aria-selected", "true");
    await expect(browser.locator("[data-stage-panel]").first()).toBeVisible();
    await expect(browser.locator("[data-stage-panel]").nth(1)).toBeHidden();
    await expect(browser.locator("#dsh-stage-panel-0 img")).toHaveAttribute("src", "/images/projects/dsh-qa/home.webp?v=0.8.0");

    await expect(browser.locator("[data-install-mode]")).toHaveCount(2);
    await expect(browser.locator("[data-dsh-command-copy]")).toHaveCount(2);
    await expect(browser.locator("#install-standalone")).toBeVisible();
    await expect(browser.locator("#install-plugin")).toBeVisible();

    await expect(browser.locator("[data-dsh-qa-feature]")).toHaveCount(4);
    await expect(browser.locator("[data-dsh-qa-flow-stage]")).toHaveCount(5);
    await expect(browser.locator("[data-dsh-qa-flow-stage]").last()).toContainText("PASS");

    const releaseVersion = (await browser.locator("[data-dsh-current-release] .release-meta strong").textContent())?.trim();
    expect(releaseVersion).toBe(latestVersion);
    const release = browser.locator("[data-dsh-current-release]");
    await expect(release).toContainText("models/catalog");
    await expect(release).toContainText("0.3.0-rc.1");
    await expect(release).toContainText("2026-12-13");
    await expect(browser.locator(`.ecosystem-links a[href="/${locale}/blog/ai-testing/dsh-qa-harness-model-catalog-404-pure-chat/"]`)).toBeVisible();
    await expect(badge).toContainText(releaseVersion!);
    expect(await browser.locator("[data-release-note]").count()).toBeGreaterThan(0);
    await expect(browser.locator(".ecosystem-links a")).toHaveCount(4);
  });

  test(`${locale} dsh-qa workbench tabs switch views with pointer and keyboard`, async ({ app, browser }) => {
    await app.open(`/${locale}/dsh-qa/`);

    const tabs = browser.locator("[data-stage-tab]");
    const panels = browser.locator("[data-stage-panel]");
    const detailTab = tabs.nth(2);
    await detailTab.click();
    await expect(detailTab).toHaveAttribute("aria-selected", "true");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "false");
    await expect(panels.nth(2)).toBeVisible();
    await expect(panels.first()).toBeHidden();
    await expect(browser.locator("#dsh-stage-panel-2 img")).toHaveAttribute("src", "/images/projects/dsh-qa/project-detail.webp?v=0.8.0");

    await tabs.first().click();
    await tabs.first().focus();
    await tabs.first().press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(panels.nth(1)).toBeVisible();
    await tabs.nth(1).focus();
    await tabs.nth(1).press("End");
    await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
    await expect(panels.last()).toBeVisible();
    await tabs.last().focus();
    await tabs.last().press("Home");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await expect(panels.first()).toBeVisible();
  });

  test(`${locale} dsh-qa opens a readable full-size workbench preview`, async ({ app, browser }) => {
    await app.open(`/${locale}/dsh-qa/`);

    const zoom = browser.locator("[data-zoom-src]").first();
    const inlineWidth = await browser.evaluate(() =>
      document.querySelector("#dsh-stage-panel-0 img")?.getBoundingClientRect().width ?? 0,
    );
    await zoom.click();

    const dialog = browser.locator("[data-workbench-dialog]");
    await expect(dialog).toBeVisible();
    await expect(browser.locator("[data-zoom-image]")).toHaveAttribute("src", "/images/projects/dsh-qa/home.webp?v=0.8.0");
    await expect(browser.locator("[data-zoom-title]")).toHaveText(locale === "zh-cn" ? "测试首页" : "Home dashboard");
    await expect(browser.locator("[data-zoom-original]")).toHaveAttribute("href", "/images/projects/dsh-qa/home.webp?v=0.8.0");

    const dialogWidth = await browser.evaluate(() =>
      document.querySelector("[data-zoom-image]")?.getBoundingClientRect().width ?? 0,
    );
    expect(dialogWidth).toBeGreaterThan(inlineWidth + 80);

    await browser.locator("[data-zoom-close]").click();
    await expect(dialog).toBeHidden();

    await zoom.click();
    await expect(dialog).toBeVisible();
    await browser.locator("body").press("Escape");
    await expect(dialog).toBeHidden();
  });

  test(`${locale} dsh-qa install commands copy correctly and fail safely`, async ({ app, browser }) => {
    await browser.addInitScript(() => {
      const state = window as Window & { __copied?: string };
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (text: string) => { state.__copied = text; } },
      });
    });
    await app.open(`/${locale}/dsh-qa/`);

    const buttons = browser.locator("[data-dsh-command-copy]");
    await expect(buttons).toHaveCount(2);
    const firstCommand = (await browser.locator("[data-install-mode] code").first().textContent())?.trim();
    await buttons.first().click();
    await expect(browser.locator("[data-dsh-command-copy] [data-copy-label]").first()).toHaveText(copiedLabel);
    const copiedState = await browser.evaluate(() =>
      document.querySelector("[data-dsh-command-copy]")?.closest("[data-copy-state]")?.getAttribute("data-copy-state") ?? "",
    );
    expect(copiedState).toBe("copied");
    const copied = await browser.evaluate(() => (window as Window & { __copied?: string }).__copied ?? "");
    expect(copied).toBe(firstCommand);

    await browser.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
      });
    });
    await buttons.nth(1).click();
    await expect(browser.locator("[data-dsh-command-copy] [data-copy-label]").nth(1)).toHaveText(copyFailedLabel);
    const failedState = await browser.evaluate(() => {
      const button = document.querySelectorAll("[data-dsh-command-copy]")[1];
      return button?.closest("[data-copy-state]")?.getAttribute("data-copy-state") ?? "";
    });
    expect(failedState).toBe("failed");
  });

  test(`${locale} dsh-qa release history and localized route stay operable`, async ({ app, browser }) => {
    await app.open(`/${locale}/dsh-qa/`);

    const history = browser.locator("[data-dsh-release-history]");
    await expect(history).not.toHaveAttribute("open");
    const historySummary = browser.locator("[data-dsh-release-history] > summary");
    await historySummary.focus();
    const historyFocus = await browser.evaluate(() => {
      const node = document.querySelector("[data-dsh-release-history] > summary");
      if (!node) return null;
      const style = getComputedStyle(node);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(historyFocus?.outlineStyle).toBe("solid");
    expect(historyFocus?.outlineWidth).toBe("2px");
    await historySummary.click();
    await expect(history).toHaveAttribute("open");
    const firstRelease = browser.locator("[data-release-note]").first();
    await expect(firstRelease).toContainText("v0.8.0");
    await expect(firstRelease).toBeVisible();
    await browser.locator("[data-release-note] > summary").first().click();
    await expect(firstRelease).toHaveAttribute("open");
    await expect(browser.locator("[data-release-note] ul li").first()).toBeVisible();
    await expect(browser.locator('[data-release-note] a[href*="github.com/naodeng/dsh-qa/releases/tag/"]').first()).toBeVisible();

    await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}/dsh-qa/?$`));
    const otherLocale = locale === "en" ? "zh-cn" : "en";
    await browser.locator("header [data-locale-trigger]").click();
    await expect(browser.locator(`header [data-locale-option][data-lang="${otherLocale}"]`)).toHaveAttribute(
      "href",
      `/${otherLocale}/dsh-qa/`,
    );
  });

  test(`${locale} dsh-qa grids adapt without horizontal overflow`, async ({ app, browser }) => {
    await app.open(`/${locale}/dsh-qa/`);
    for (const [width, expected] of [
      [390, { meta: 1, modes: 1, capabilities: 1, flow: 1 }],
      [768, { meta: 1, modes: 2, capabilities: 1, flow: 2 }],
      [1024, { meta: 3, modes: 2, capabilities: 2, flow: 5 }],
      [1440, { meta: 3, modes: 2, capabilities: 2, flow: 5 }],
      [2048, { meta: 3, modes: 2, capabilities: 2, flow: 5 }],
    ] as const) {
      await browser.setViewport({ width, height: 900 });
      const layout = await browser.evaluate(() => {
        const tracks = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(" ").length;
        return {
          meta: tracks(".workbench__meta"),
          modes: tracks(".mode-grid"),
          capabilities: tracks(".capability-grid"),
          flow: tracks(".flow-grid"),
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      const { pageWidth, viewportWidth, ...counts } = layout;
      expect(counts).toEqual(expected);
      expect(pageWidth).toBeLessThanOrEqual(viewportWidth + 1);
    }

    await browser.setViewport({ width: 375, height: 844 });
    await app.open(`/${locale}/dsh-qa/`);
    await expect(browser.locator("[data-dsh-command-copy]").first()).toBeVisible();
    expect(await browser.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    )).toBe(true);
  });

  test(`${locale} dsh-qa theming and motion follow the site system`, async ({ app, browser }) => {
    await app.open(`/${locale}/dsh-qa/`);
    const readSurfaces = () => browser.evaluate(() => {
      const color = (selector: string) => getComputedStyle(document.querySelector(selector)!).backgroundColor;
      return {
        theme: document.documentElement.dataset.theme,
        hero: color(".product-hero"),
        installedBand: color("#quickstart"),
        selectedTab: color("[data-stage-tab]"),
        card: color(".workbench"),
        backdrop: getComputedStyle(document.querySelector(".product-hero")!).backdropFilter,
      };
    });

    const light = await readSurfaces();
    expect(light).toMatchObject({
      theme: "light",
      hero: "rgb(250, 249, 246)",
      installedBand: "rgb(255, 255, 255)",
      selectedTab: "rgb(23, 107, 117)",
      card: "rgb(255, 255, 255)",
      backdrop: "none",
    });

    await browser.addInitScript(() => localStorage.setItem("themePreference", "dark"));
    await app.open(`/${locale}/dsh-qa/`);
    await expect(browser.locator("html")).toHaveAttribute("data-theme", "dark");
    const dark = await readSurfaces();
    expect(dark).toMatchObject({
      theme: "dark",
      hero: "rgb(19, 25, 28)",
      installedBand: "rgb(26, 34, 38)",
      selectedTab: "rgb(18, 204, 216)",
      card: "rgb(26, 34, 38)",
    });

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(`/${locale}/dsh-qa/`);
    const motion = await browser.evaluate(() => ({
      tab: getComputedStyle(document.querySelector("[data-stage-tab]")!).transitionDuration,
      button: getComputedStyle(document.querySelector(".product-btn")!).transitionDuration,
    }));
    expect(motion.tab).toBe("0s");
    expect(motion.button).toBe("0s");
  });
}
