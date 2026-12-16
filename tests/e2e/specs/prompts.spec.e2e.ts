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
    await browser.locator('#pd-pagination button').last().click();
    await expect(browser).toHaveURL(/page=2/);
    await browser.locator("#pd-size").selectOption({ value: "24" });
    await expect(browser.locator("#pd-cards .prompt-item")).toHaveCount(24);
    await browser.locator("#pd-list").click();
    await expect(browser.locator("#pd-cards.pd-list")).toBeVisible();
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
