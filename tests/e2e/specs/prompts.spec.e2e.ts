import { test } from "@e2e-dev/web";
import { expect } from "e2e";

for (const locale of ["en", "zh-cn"] as const) {
  test(`${locale} prompt directory searches, filters and recovers`, async ({ app, browser }) => {
    await app.open(`/${locale}/prompts/`);
    const search = browser.locator("#prompt-directory-search");
    await expect(search).toBeVisible();
    await expect(browser.locator("#pd-cards .prompt-item")).toHaveCount(12);
    await search.fill(locale === "en" ? "performance result analysis" : "性能结果分析");
    await expect(browser.locator("#pd-cards .prompt-item")).toHaveCount(1);
    await expect(browser.locator("#pd-cards h2")).toContainText(locale === "en" ? /Performance Result Analysis/i : /性能结果分析/);
    await search.fill("zzzz-no-prompt-match");
    await expect(browser.locator("#pd-empty")).toBeVisible();
    await browser.locator("#pd-reset").click();
    await expect(search).toHaveValue("");
    await browser.locator('#pd-sidebar [data-facet="area"][data-value="api-integration"]').click();
    await expect(browser).toHaveURL(/area=api-integration/);
    await expect(browser.locator("#pd-cards .prompt-item").first()).toHaveAttribute("data-area", "api-integration");
    await browser.locator('#pd-selected [data-remove="all"]').click();
    await browser.locator('#pd-pagination a').last().click();
    await expect(browser).toHaveURL(new RegExp(`/${locale}/prompts/page/2/#pd-results$`));
    await expect(browser.locator("#pd-count")).toContainText("13–24");
    await browser.locator("#pd-size").selectOption({ value: "24" });
    await expect(browser.locator("#pd-cards .prompt-item")).toHaveCount(24);
    await browser.locator("#pd-list").click();
    await expect(browser.locator("#pd-cards.pd-list")).toBeVisible();
  });

  test(`${locale} static prompt pagination survives reload, locale switch and filtering`, async ({ app, browser }) => {
    const other = locale === "en" ? "zh-cn" : "en";
    const pathname = `/${locale}/prompts/page/2/`;
    await app.open(pathname);
    await expect(browser.locator("#pd-count")).toContainText("13–24");
    await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://inaodeng.com" + pathname);
    await expect(browser.locator("#pd-pagination a").first()).toHaveAttribute("href", `/${locale}/prompts/#pd-results`);
    const origin = new URL(await browser.url()).origin;
    const switcher = browser.locator(`[data-locale-option][data-lang="${other}"]`).first();
    await expect(switcher).toHaveAttribute("href", `${origin}/${other}/prompts/page/2/`);
    const first = await browser.locator("#pd-cards a[data-open]").first().getAttribute("data-open");
    await app.open(`/${locale}/prompts/?page=2`);
    await expect(browser).toHaveURL(new RegExp(pathname + "$"));
    await expect(browser.locator("#pd-cards a[data-open]").first()).toHaveAttribute("data-open", first!);
    await browser.locator("#pd-size").selectOption({ value: "24" });
    await browser.locator("#pd-pagination button[data-page]").last().click();
    await expect(browser.locator("#pd-count")).toContainText("25–48");
    await expect(browser).toHaveURL(/prompts\/\?size=24&page=2$/);
    await expect(switcher).toHaveAttribute("href", `${origin}/${other}/prompts/?size=24&page=2`);
    await app.open(`/${locale}/prompts/?size=24&page=2`);
    await expect(browser.locator("#pd-count")).toContainText("25–48");
  });

  test(`${locale} prompt saves and recent visits persist`, async ({ app, browser }) => {
    await app.open(`/${locale}/prompts/`);
    await browser.locator("#pd-cards .prompt-star").first().click();
    await browser.locator('[data-view="saved"]').click();
    await expect(browser.locator("#pd-cards .prompt-item")).toHaveCount(1);
    await browser.locator("#pd-cards a[data-open]").first().click();
    await expect(browser).toHaveURL(new RegExp(`/${locale}/prompts/requirements-analysis/`));
    await app.open(`/${locale}/prompts/`);
    await browser.locator('[data-view="recent"]').click();
    await expect(browser.locator("#pd-cards .prompt-item")).toHaveCount(1);
    await browser.locator('[data-view="saved"]').click();
    await browser.locator("#pd-cards .prompt-star").first().click();
    await expect(browser.locator("#pd-empty")).toBeVisible();
  });

  test(`${locale} old prompt links and mobile filters work`, async ({ app, browser }) => {
    await browser.setViewport({ width: 390, height: 844 });
    await app.open(`/${locale}/prompts/all/?area=api-integration&variant=standard`);
    await expect(browser.locator("#pd-cards .prompt-item").first()).toHaveAttribute("data-area", "api-integration");
    await browser.locator("#pd-filter-open").click();
    await expect(browser.locator("#pd-dialog")).toBeVisible();
    await browser.locator('#pd-drawer-filters [data-facet="area"][data-value="requirements-planning"]').click();
    await browser.locator("#pd-done").click();
    await expect(browser.locator("#pd-cards .prompt-item").first()).toHaveAttribute("data-area", "requirements-planning");
    const widths = await browser.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client + 1);
  });
}

test("English prompt detail exposes variants, source, and related prompts", async ({ app, browser, screen }) => {
  await app.open("/en/prompts/test-strategy/");
  await browser.evaluate(() => {
    const testWindow = window as Window & {
      __e2eClipboard?: string;
      __e2eCopyFeedbackSeen?: boolean;
      __e2eCopyFeedbackObserver?: MutationObserver;
    };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { testWindow.__e2eClipboard = text; } },
    });
    testWindow.__e2eCopyFeedbackSeen = false;
    const copyText = document.querySelector(".prompt-copy-btn-text");
    if (!copyText) throw new Error("Prompt copy button text was not found");
    testWindow.__e2eCopyFeedbackObserver = new MutationObserver(() => {
      if (copyText.textContent?.trim() === "Copied!") {
        testWindow.__e2eCopyFeedbackSeen = true;
        testWindow.__e2eCopyFeedbackObserver?.disconnect();
      }
    });
    testWindow.__e2eCopyFeedbackObserver.observe(copyText, { childList: true, characterData: true, subtree: true });
  });
  await expect(screen.getByRole("heading", { name: "Test Strategy Prompt", level: 1 })).toBeVisible();
  await expect(browser.locator(".prompt-at-a-glance")).toBeVisible();
  await expect(browser.locator(".prompt-variants a")).toHaveCount(4);
  const copyButton = browser.locator(".prompt-copy-btn");
  await expect(copyButton).toBeVisible();
  const rawPrompt = await copyButton.getAttribute("data-raw-content");
  expect(rawPrompt).toBeTruthy();
  await copyButton.click();
  const copyResult = await browser.evaluate(() => {
    const testWindow = window as Window & { __e2eClipboard?: string; __e2eCopyFeedbackSeen?: boolean };
    return {
      copiedPrompt: testWindow.__e2eClipboard ?? "",
      showedCopiedFeedback: testWindow.__e2eCopyFeedbackSeen === true,
    };
  });
  expect(copyResult.copiedPrompt).toBe(rawPrompt!);
  expect(copyResult.showedCopiedFeedback).toBe(true);
  await expect(browser.locator(".prompt-source-link")).toHaveAttribute(
    "href",
    /github\.com\/naodeng\/awesome-qa-prompt\/blob\/main\/testing-types\//,
  );
  await expect(browser.locator("#prompt-workflow-heading")).toBeVisible();
  await expect(browser.locator("[data-related-prompt]")).toHaveCount(6);
});

test("Chinese prompt detail exposes the mobile variant and related prompts", async ({ browser, screen }) => {
  // 页面包含外部统计和字体资源，详情断言只需要 DOM 就绪。
  await browser.goto("/zh-cn/prompts/test-strategy-Mobile/", { waitUntil: "domcontentloaded" });
  await expect(screen.getByRole("heading", { name: "测试策略 Prompt - 移动端版", level: 1 })).toBeVisible();
  await expect(browser.locator(".prompt-variants a.is-current")).toContainText("移动端");
  await expect(browser.locator(".prompt-related-prompts")).toBeVisible();
  await browser.locator("[data-related-prompt]").first().click();
  await expect(browser).toHaveURL(/\/zh-cn\/prompts\/[^/]+\/$/);
});

for (const locale of ["en", "zh-cn"] as const) {
  for (const slug of ["test-case-writing", "workflows/daily"] as const) {
    test(`${locale} ${slug} prompt TOC supports keyboard navigation on mobile`, async ({ app, browser }) => {
      await browser.emulateMedia({ reducedMotion: "reduce" });
      await browser.setViewport({ width: 390, height: 844 });
      await app.open(`/${locale}/prompts/${slug}/`);

      const toc = browser.locator(".toc-details-mobile");
      await expect(toc).toBeVisible();
      await expect(toc).not.toHaveAttribute("open", "");
      const layout = await browser.evaluate(() => {
        const tocBounds = document.querySelector(".toc-details-mobile")!.getBoundingClientRect();
        const navigationBounds = document.querySelector(".prompt-detail-sidebar, .workflow-sidebar-left")!.getBoundingClientRect();
        return { tocTop: tocBounds.top, navigationBottom: navigationBounds.bottom };
      });
      expect(layout.tocTop).toBeGreaterThanOrEqual(layout.navigationBottom);
      const summary = browser.locator(".toc-details-mobile summary");
      await summary.press("Enter");
      await expect(toc).toHaveAttribute("open", "");
      const link = browser.locator(".toc-details-mobile a").nth(1);
      const href = await link.getAttribute("href");
      await link.press("Enter");
      expect(decodeURIComponent(new URL(await browser.url()).hash)).toBe(href);
      const topOffset = await browser.evaluate((fragment) => {
        const target = document.getElementById(decodeURIComponent(fragment!.slice(1)));
        const header = document.querySelector(".l-header")?.getBoundingClientRect().bottom ?? 0;
        return (target?.getBoundingClientRect().top ?? -1) - header;
      }, href);
      expect(topOffset).toBeGreaterThanOrEqual(-1);
      const widths = await browser.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.client + 1);
    });
  }
}

test("prompt area counts include mixed-language matches before selecting a facet", async ({ app, browser }) => {
  await app.open("/zh-cn/prompts/?q=API+测试");
  const facet = browser.locator('#pd-sidebar [data-value="security-accessibility"]');
  const count = Number(await browser.locator('#pd-sidebar [data-value="security-accessibility"] span:last-child').textContent());
  expect(count).toBeGreaterThan(0);
  await facet.click();
  await expect(browser.locator("#pd-count")).toContainText(count + " 个提示词");
  await expect(browser.locator('#pd-cards [data-area="security-accessibility"]')).toHaveCount(Math.min(count, 12));
});

for (const locale of ["en","zh-cn"]) {
  test(`${locale} prompt shortcuts retain filters, tasks and workflows use localized data`, async ({ app, browser }) => {
    await app.open(`/${locale}/prompts/?variant=standard`);
    const targets = ["requirements-analysis","test-case-writing","api-testing","automation-testing","performance-testing","bug-analysis"];
    for (const [index,id] of targets.entries()) {
      const button = browser.locator("[data-query]").nth(index);
      const label = await button.textContent();
      await button.click();
      await expect(browser.locator("#prompt-directory-search")).toHaveValue(label!.trim());
      await expect(browser.locator("#pd-cards a").first()).toHaveAttribute("data-open",id);
      await expect(browser).toHaveURL(/variant=standard/);
    }
    await browser.locator(".pd-search-clear").click();
    await browser.locator('[data-view="tasks"]').click();
    await browser.locator("#pd-task-panel button").first().click();
    await expect(browser.locator('[data-remove="task"]')).toBeVisible();
    await browser.locator('[data-view="flows"]').click();
    await expect(browser.locator(".pd-layout")).toBeHidden();
    for (const key of ["daily","sprint","release"]) {
      await expect(browser.locator(`#pd-flow-panel a[href="/${locale}/prompts/workflows/${key}/"]`)).toBeVisible();
    }
    await browser.locator("#prompt-directory-search").fill("API");
    await expect(browser.locator(".pd-layout")).toBeVisible();
    await browser.locator("#pd-sidebar summary").click();
    await browser.locator('#pd-sidebar [data-value="intermediate"]').click();
    await expect(browser.locator('[data-remove="level"]')).toContainText(locale === "en" ? "Intermediate" : "中级");
  });

  test(`${locale} prompt directory fits wide screens and mobile pagination clears sticky search`, async ({ app,browser }) => {
    await app.open(`/${locale}/prompts/`);
    for (const [width, height, columns] of [[2560,1440,4],[3840,2160,6],[390,844,1],[320,640,1]]) {
      await browser.setViewport({width,height});
      const layout = await browser.evaluate(() => {
        const cells = [...document.querySelectorAll("#pd-cards li")].map(el => el.getBoundingClientRect());
        return {columns:cells.filter(c => c.top === cells[0].top).length, overflow:document.documentElement.scrollWidth - innerWidth};
      });
      expect(layout.columns).toBe(columns);
      expect(layout.overflow).toBeLessThanOrEqual(1);
    }
    await browser.locator("#pd-pagination a").last().click();
    await expect(browser.locator(".pd-toolbar")).toBeFocused();
    expect(await browser.evaluate(() => document.querySelector(".pd-toolbar")!.getBoundingClientRect().top -
      document.querySelector(".pd-search")!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
    await expect(browser.locator("#pd-count")).toContainText("13–24");
  });
}

test("prompt keyboard navigation, last page and drawer reset", async ({ app,browser }) => {
  await app.open("/zh-cn/prompts/?page=999");
  const total = await browser.evaluate(() => JSON.parse(document.querySelector("#pd-data")!.textContent!).entries.length);
  await expect(browser.locator("#pd-cards li")).toHaveCount(total % 12 || 12);
  await expect(browser.locator("#pd-pagination button").last()).toHaveAttribute("disabled","");
  const search = browser.locator("#prompt-directory-search");
  await search.fill("需求分析");
  await search.press("ArrowDown");
  const first = browser.locator("#pd-cards a").first();
  await expect(first).toBeFocused();
  await first.press("Escape");
  await expect(search).toBeFocused();
  await browser.setViewport({width:390,height:844});
  await browser.locator("#pd-filter-open").click();
  await browser.locator('#pd-drawer-filters [data-value="api-integration"]').click();
  await browser.locator("#pd-clear-filters").click();
  await browser.locator("#pd-done").click();
  await expect(search).toHaveValue("需求分析");
  await expect(first).toHaveAttribute("data-open","requirements-analysis");
});
