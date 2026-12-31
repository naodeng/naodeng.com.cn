import { test } from "@e2e-dev/web";
import { expect } from "e2e";
import { measureContrast } from "../support/wcag-contrast";

for (const locale of ["zh-cn", "en"] as const) {
  test(`${locale} QA Skills directory searches and filters the catalog`, async ({ app, browser }) => {
    await app.open(`/${locale}/qaskills/`);

    await expect(browser.locator("[data-qaskills-directory]")).toBeVisible();
    const sync = browser.locator(".heading .sync-date");
    await expect(sync).toBeVisible();
    await expect(sync).toContainText(locale === "zh-cn" ? "最近同步" : "Last synced");
    const date = await browser.locator(".heading time").getAttribute("datetime");
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    await expect(sync).toContainText(date!);
    await expect(browser.locator("#quickstart time, #quickstart small")).toHaveCount(0);
    await expect(browser.locator("[data-recommended-skill]")).toHaveCount(6);
    await expect(browser.locator("#qaskills-search")).toBeVisible();
    expect(await browser.locator("a.card[data-slug]").count()).toBeGreaterThan(0);

    await browser.locator("#qaskills-search").fill("API");
    await expect(browser.locator("#qaskills-results")).toContainText(/\d+/);
    await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeVisible();
    await expect(browser.locator("[data-qaskills-default-only]").first()).toBeHidden();

    await browser.locator("#qaskills-search").fill("zzzz-no-skill-match");
    await expect(browser.locator("#qaskills-empty")).toBeVisible();
    await browser.locator("#qaskills-clear").click();
    await expect(browser.locator("#qaskills-search")).toHaveValue("");
    await expect(browser.locator("#qaskills-empty")).toBeHidden();
    await expect(browser.locator("[data-qaskills-default-only]").first()).toBeVisible();
    await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeVisible();
    expect(await browser.evaluate(() => (document.activeElement as HTMLElement | null)?.id)).toBe("qaskills-search");
  });
}

test("QA Skills category and lifecycle filters combine before opening the matching detail", async ({ app, browser }) => {
  await app.open("/zh-cn/qaskills/");
  await browser.locator(".more-filter-details > summary").click();
  await browser.locator('[data-filter="type"]').click();
  await expect(browser.locator('a.card[data-slug="requirements-analysis"]')).toBeVisible();
  const lifecycle = browser.locator('[data-lifecycle-filter="requirements-strategy"]');
  await lifecycle.click();
  await expect(browser.locator('a.card[data-slug="requirements-analysis"]')).toBeVisible();
  await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeHidden();
  await browser.locator('a.card[data-slug="requirements-analysis"]').click();

  await expect(browser).toHaveURL(/\/zh-cn\/qaskills\/requirements-analysis\/?$/);
  await browser.locator(".problem-details summary").click();
  await expect(browser.locator("#section-problem")).toContainText("验收标准无法直接验证");
  await expect(browser.locator("#quick-start")).toBeVisible();
  await browser.locator('[data-locale-trigger]').first().click();
  await browser.locator('[data-locale-option][data-lang="en"]').first().click();
  await expect(browser).toHaveURL(/\/en\/qaskills\/requirements-analysis\/?$/);
  await expect(browser.locator("#quick-start")).toBeVisible();
});

test("QA Skills category counts stay aligned with each visible result set", async ({ app, browser }) => {
  await app.open("/zh-cn/qaskills/");

  for (const category of ["all", "type", "workflow", "plus"] as const) {
    await browser.locator(`[data-filter="${category}"]`).click();
    const state = await browser.evaluate(() => {
      const selected = document.querySelector(".filter-option.is-active[data-filter]");
      const cards = [...document.querySelectorAll("a.card[data-slug]")];
      const expected = cards.filter(card => selected?.getAttribute("data-filter") === "all" ||
        card.getAttribute("data-category") === selected?.getAttribute("data-filter"));
      const visibleCount = cards.filter((card) => !card.closest("li")?.hasAttribute("hidden")).length;
      const resultCount = Number(document.querySelector("#qaskills-results")?.textContent?.match(/\d+/)?.[0] || -1);
      return {
        selected: selected?.getAttribute("data-filter"),
        pressed: selected?.getAttribute("aria-pressed"),
        displayedCount: Number(selected?.querySelector("span:last-child")?.textContent || -1),
        visibleCount,
        total: expected.length,
        resultCount,
      };
    });

    expect(state.selected).toBe(category);
    expect(state.pressed).toBe("true");
    expect(state.displayedCount).toBe(state.total);
    expect(state.resultCount).toBe(state.total);
    expect(state.visibleCount).toBe(Math.min(state.total, 12));
  }
});

test("QA Skills secondary and lifecycle facet counts follow the current search", async ({ app, browser }) => {
  await app.open("/zh-cn/qaskills/");
  await browser.locator("#qaskills-search").fill("API");
  await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeVisible();
  await browser.locator(".more-filter-details > summary").click();

  const groupSummaries = browser.locator("#qaskills-secondary-filters [data-secondary-group] > summary");
  for (let index = 0; index < await groupSummaries.count(); index += 1) {
    const summary = groupSummaries.nth(index);
    if (await summary.isVisible()) await summary.click();
  }

  // 汇总各页实际展示的卡片，独立核对筛选项的全量匹配数。
  const facets = await browser.evaluate(() => {
    const visibleCards: Element[] = [];
    const next = document.querySelector<HTMLButtonElement>("#next-page")!;
    do {
      visibleCards.push(...document.querySelectorAll(".cards li:not([hidden]) a.card"));
      if (next.disabled) break;
      next.click();
    } while (visibleCards.length < document.querySelectorAll("a.card").length);
    const readCount = (button: Element) => Number(button.querySelector("[data-filter-count]")?.textContent || -1);
    const secondary = Array.from(document.querySelectorAll("[data-secondary-filter]:not([hidden])")).map((button) => {
      const key = button.getAttribute("data-secondary-filter");
      const actual = visibleCards.filter((card) => card.getAttribute("data-secondary-category") === key).length;
      return { displayed: readCount(button), actual };
    });
    const lifecycle = Array.from(document.querySelectorAll("[data-lifecycle-filter]")).map((button) => {
      const stage = button.getAttribute("data-lifecycle-filter") || "";
      const actual = visibleCards.filter((card) =>
        (card.getAttribute("data-lifecycle-stages") || "").split(" ").includes(stage),
      ).length;
      return { displayed: readCount(button), actual };
    });
    const result = Number(document.querySelector("#qaskills-results")?.textContent?.match(/\d+/)?.[0] || -1);
    return { secondary, lifecycle, result, shown: new Set(visibleCards).size };
  });

  expect(facets.result).toBeGreaterThan(12);
  expect(facets.shown).toBe(facets.result);
  expect(facets.secondary.length).toBeGreaterThan(0);
  expect(facets.secondary.every(({ displayed, actual }) => displayed === actual)).toBe(true);
  expect(facets.lifecycle.every(({ displayed, actual }) => displayed === actual)).toBe(true);
});

test("QA Skills subcategory filters refine and clear the selected category", async ({ app, browser }) => {
  await app.open("/zh-cn/qaskills/");
  const secondaryFilters = browser.locator("#qaskills-secondary-filters");
  await expect(secondaryFilters).toBeHidden();
  await browser.locator(".more-filter-details > summary").click();
  await browser.locator('[data-filter="type"]').click();
  await expect(secondaryFilters).toBeVisible();

  const targetCard = browser.locator('a.card[data-slug="requirements-analysis"]');
  const subcategory = await targetCard.getAttribute("data-secondary-category");
  expect(subcategory).toBeTruthy();
  const groupSummaries = browser.locator("#qaskills-secondary-filters [data-secondary-group] > summary");
  for (let index = 0; index < await groupSummaries.count(); index += 1) {
    const summary = groupSummaries.nth(index);
    if (await summary.isVisible()) await summary.click();
  }

  const subcategoryFilter = browser.locator(`#qaskills-secondary-filters [data-secondary-filter="${subcategory}"]`);
  await expect(subcategoryFilter).toBeVisible();
  await subcategoryFilter.click();
  await expect(targetCard).toBeVisible();
  await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeHidden();

  await browser.locator('[data-filter="workflow"]').click();
  await expect(browser.locator('[data-filter="workflow"]')).toHaveAttribute("aria-pressed", "true");
  await expect(browser.locator("#qaskills-secondary-filters [data-secondary-filter].is-active")).toHaveCount(0);
  await expect(browser.locator("#qaskills-results")).toContainText(/\d+/);

  await browser.locator("#qaskills-clear").click();
  await expect(browser.locator('[data-filter="all"]')).toHaveAttribute("aria-pressed", "true");
  await expect(targetCard).toBeVisible();
  await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeVisible();
});

test("QA Skills plus and lifecycle filters expose matching and unavailable states", async ({ app, browser }) => {
  await app.open("/zh-cn/qaskills/");
  await browser.locator(".more-filter-details > summary").click();
  await browser.locator('[data-filter="plus"]').click();

  const incompatibleStage = browser.locator('[data-lifecycle-filter="functional-compatibility"]');
  const compatibleStage = browser.locator('[data-lifecycle-filter="requirements-strategy"]');
  await expect(incompatibleStage).toHaveAttribute("disabled", "");
  await expect(compatibleStage).not.toHaveAttribute("disabled", "");
  await compatibleStage.click();
  await expect(browser.locator('a.card[data-slug="test-strategy-plus"]')).toBeVisible();
  await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeHidden();

  await browser.locator("#qaskills-clear").click();
  await expect(browser.locator('[data-filter="all"]')).toHaveAttribute("aria-pressed", "true");
  await expect(incompatibleStage).not.toHaveAttribute("disabled", "");
});

test("QA Skills lifecycle filters remain readable and reachable on mobile", async ({ app, browser }) => {
  await browser.emulateMedia({ reducedMotion: "reduce" });
  await browser.setViewport({ width: 390, height: 844 });

  for (const locale of ["zh-cn", "en"] as const) {
    await app.open(`/${locale}/qaskills/#qaskills-search`);
    await browser.evaluate(() => {
      const style = document.createElement("style");
      style.textContent = "*, *::before, *::after { transition: none !important; }";
      document.head.append(style);
    });
    await browser.locator("#open-filters").click();
    await expect(browser.locator("#filter-drawer")).toBeVisible();

    const heights = await browser.evaluate(() =>
      Array.from(document.querySelectorAll(".chips-lifecycle [data-lifecycle-filter]"), (element) =>
        Math.round(element.getBoundingClientRect().height),
      ),
    );
    expect(heights.length, `${locale} lifecycle filters exist`).toBeGreaterThan(0);
    expect(Math.min(...heights), `${locale} minimum touch target`).toBeGreaterThanOrEqual(44);
    expect(Math.max(...heights), `${locale} compact layout`).toBeLessThanOrEqual(48);

    for (const theme of ["light", "dark"] as const) {
      await browser.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      const selector = '[data-lifecycle-filter="requirements-strategy"] [data-filter-label]';
      const filter = browser.locator('[data-lifecycle-filter="requirements-strategy"]');
      const label = await browser.evaluate(measureContrast, selector);
      expect(label.missing, `${locale} ${theme} label exists`).toBe(false);
      expect(label.fontSize ?? 0, `${locale} ${theme} label size`).toBeGreaterThanOrEqual(14);
      expect(label.ratio ?? 0, `${locale} ${theme} label contrast`).toBeGreaterThanOrEqual(label.threshold ?? 100);

      await filter.click();
      await expect(filter).toHaveAttribute("aria-pressed", "true");
      const selected = await browser.evaluate(measureContrast, selector);
      expect(selected.ratio ?? 0, `${locale} ${theme} selected contrast`).toBeGreaterThanOrEqual(selected.threshold ?? 100);
      await filter.click();
      await expect(filter).toHaveAttribute("aria-pressed", "false");
    }
  }
});

for (const locale of ["en", "zh-cn"] as const) {
  for (const slug of ["negative-scenario-discovery", "manual-testing"] as const) {
    test(`${locale}/${slug} keeps long skill steps within a phone viewport`, async ({ app, browser }) => {
      await browser.setViewport({ width: 1440, height: 900 });
      await app.open(`/${locale}/qaskills/${slug}/`);
      await browser.setViewport({ width: 390, height: 900 });
      expect(await browser.locator(".how-it-works li").count()).toBeGreaterThan(0);
      await expect.poll(() => browser.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

      if (locale === "en" && slug === "manual-testing") {
        const lines = await browser.evaluate(() => {
          const heading = document.querySelector(".console-hero h1");
          if (!heading) return [];
          const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
          let node: Node | null;
          while ((node = walker.nextNode())) {
            const start = node.textContent!.indexOf("Exploratory");
            if (start < 0) continue;
            return Array.from("Exploratory", (_, index) => {
              const range = document.createRange();
              range.setStart(node!, start + index);
              range.setEnd(node!, start + index + 1);
              return Math.round(range.getBoundingClientRect().top);
            });
          }
          return [];
        });
        expect(lines).toHaveLength("Exploratory".length);
        expect(new Set(lines).size).toBe(1);
      }
    });
  }

  test(`${locale} skill installation controls and command stay usable on mobile`, async ({ app, browser }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await browser.setViewport({ width: 390, height: 844 });
    await app.open(`/${locale}/qaskills/requirements-analysis/`);
    const checkHeight = async (selector: string) => {
      const heights = await browser.evaluate((query) =>
        Array.from(document.querySelectorAll(query), (element) => element.getBoundingClientRect().height), selector);
      expect(heights.length, `${selector} exists`).toBeGreaterThan(0);
      expect(Math.min(...heights), selector).toBeGreaterThanOrEqual(44);
    };
    await checkHeight(".console-hero .console-button");
    await checkHeight(".console-source-link");
    await browser.locator(".toc-toggle").click();
    await checkHeight(".elevator-link");
    await browser.locator(".console-hero [data-use-now]").click();
    await expect(browser.locator(".sheet")).toBeVisible();
    await checkHeight(".quick-install-top button");
    await browser.locator('[data-preview="prompt"]').click();
    await checkHeight(".quick-doc-top button");
    const position = await browser.evaluate(() => {
      const rect = document.querySelector(".documents")!.getBoundingClientRect();
      return { top: rect.top, left: rect.left, right: innerWidth - rect.right };
    });
    expect(Math.min(position.top, position.left, position.right)).toBeGreaterThan(0);
    await browser.locator(".documents [data-close]").click();
    const width = await browser.evaluate(() => {
      const element = document.querySelector(".console-hero-command pre")!;
      return { scroll: element.scrollWidth, client: element.clientWidth };
    });
    expect(width.scroll).toBeLessThanOrEqual(width.client + 1);
    await browser.locator(".sheet [data-close]").click();
    await expect(browser.locator(".sheet")).toBeHidden();
    await browser.locator('[href="#section-how-it-works"]').click();
    await expect(browser.locator(".how-it-works")).toBeVisible();
    await expect(browser.locator(".dock")).toBeVisible();
    await browser.locator(".dock [data-use-now]").click();
    await expect(browser.locator(".sheet")).toBeVisible();
  });
}

for (const item of [
  { locale: "zh-cn", slug: "requirements-analysis" },
  { locale: "en", slug: "api-testing" },
] as const) {
  test(`${item.locale} lifecycle path opens a localized skill detail`, async ({ app, browser }) => {
    await app.open(`/${item.locale}/qaskills/`);
    await browser.locator('[data-view="stages"]').click();
    const link = browser.locator(`#lifecycle-path a.lifecycle-skill[data-slug="${item.slug}"]`);
    await expect(link).toBeVisible();
    await link.click();
    await expect(browser).toHaveURL(new RegExp(`/${item.locale}/qaskills/${item.slug}/?$`));
    await expect(browser.locator(".skill-console")).toBeVisible();
  });
}

for (const item of [
  { locale: "zh-cn", useLabel: "立即使用" },
  { locale: "en", useLabel: "Use now" },
] as const) {
  test(`${item.locale} QA Skill detail exposes source instructions and its install path`, async ({ app, browser, screen }) => {
    await browser.addInitScript(() => {
      const testWindow = window as Window & { __e2eClipboard?: string };
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (text: string) => { testWindow.__e2eClipboard = text; } },
      });
    });
    await app.open(`/${item.locale}/qaskills/requirements-analysis/`);

    await expect(browser.locator(".skill-console")).toBeVisible();
    await expect(screen.getByRole("link", { name: item.useLabel })).toHaveAttribute("href", "#quick-start");
    await expect(browser.locator("#section-problem")).toBeVisible();
    await expect(browser.locator("#section-how-it-works")).toBeVisible();
    await expect(browser.locator("#npx-install-code")).toContainText("npx skills add");

    await screen.getByRole("link", { name: item.useLabel }).click();
    await expect(browser).toHaveURL(/#quick-start$/);
    await expect(browser.locator("#quick-start")).toBeVisible();
    await expect(browser.locator("#quick-start h2")).toContainText(/快速使用|Quick Start/i);
    await expect(browser.locator(".console-hero-command")).not.toContainText("Codex");
    await browser.locator(".console-hero-command button").click();
    const clipboard = () => browser.evaluate(() => (window as Window & { __e2eClipboard?: string }).__e2eClipboard);
    await expect.poll(clipboard).toBe("@skill requirements-analysis");
    await browser.locator(".quick-panel .console-button").click();
    await expect.poll(clipboard).toContain(item.locale === "zh-cn" ? "[粘贴需求内容]" : "[Paste requirement here]");
    await browser.locator('[data-preview="prompt"]').click();
    const promptTab = browser.locator('[data-doc-tab="prompt"]');
    const skillTab = screen.getByRole("tab", { name: "SKILL.md" });
    await promptTab.press("ArrowRight");
    await expect(skillTab).toBeFocused();
    await expect(skillTab).toHaveAttribute("aria-selected", "true");
    await expect(browser.locator("[data-doc-panel='skill'] .skill-raw")).toContainText("name: requirements-analysis");
    await skillTab.press("ArrowLeft");
    await expect(promptTab).toBeFocused();
    await expect(browser.locator("[data-doc-panel='prompt']")).toBeVisible();
    await skillTab.click();
    await expect(skillTab).toHaveAttribute("aria-selected", "true");
    await promptTab.click();
    await expect(promptTab).toHaveAttribute("aria-selected", "true");

    await browser.locator(".documents [data-close]").click();
    await browser.locator('[data-preview="skill"]').click();
    await expect(skillTab).toHaveAttribute("aria-selected", "true");
    await browser.locator("[data-doc-copy]").click();
    await expect.poll(clipboard).toContain("name: requirements-analysis");
    await browser.locator(".documents [data-close]").click();
    await browser.locator(".actions [data-copy]").click();
    await expect.poll(clipboard).toContain(`/${item.locale}/qaskills/requirements-analysis/`);
    await browser.locator(".example-step button").click();
    await expect.poll(clipboard).toContain("@skill requirements-analysis");
    await expect.poll(clipboard).toContain("10,000");
    const installCopy = browser.locator("#install-section [data-copy]");
    const installCommand = await installCopy.getAttribute("data-copy");
    expect(installCommand).toContain("npx skills add");
    await browser.evaluate((copiedLabel) => {
      const testWindow = window as Window & {
        __e2eCopyFeedbackSeen?: boolean;
        __e2eCopyFeedbackObserver?: MutationObserver;
      };
      const button = document.querySelector("#install-section [data-copy]");
      if (!(button instanceof HTMLElement)) throw new Error("Install copy button was not found");
      testWindow.__e2eCopyFeedbackSeen = false;
      testWindow.__e2eCopyFeedbackObserver = new MutationObserver(() => {
        if (button.textContent?.trim() === copiedLabel) {
          testWindow.__e2eCopyFeedbackSeen = true;
          testWindow.__e2eCopyFeedbackObserver?.disconnect();
        }
      });
      testWindow.__e2eCopyFeedbackObserver.observe(button, { childList: true, characterData: true, subtree: true });
    }, item.locale === "zh-cn" ? "已复制" : "Copied");
    await installCopy.click();
    await expect.poll(() => browser.evaluate(() => (window as Window & { __e2eCopyFeedbackSeen?: boolean }).__e2eCopyFeedbackSeen === true)).toBe(true);
    expect(await browser.evaluate(() => (window as Window & { __e2eClipboard?: string }).__e2eClipboard ?? "")).toBe(installCommand);
  });
}

for (const locale of ["zh-cn", "en"] as const) {
  test(`${locale} directory ranks bilingual tasks and restores a shared list`, async ({ app, browser }) => {
    await app.open(`/${locale}/qaskills/`);
    const search = browser.locator("#qaskills-search");
    const first = browser.locator(".cards li:not([hidden]) a").first();
    for (const [query, slug] of [
      ["写用例", "test-case-writing"], ["编写测试用例", "test-case-writing"],
      ["test case", "test-case-writing"], ["write test cases", "test-case-writing"],
      ["提 bug", "bug-reporting"], ["接口测试", "api-testing"],
    ]) {
      await search.fill(query);
      await expect(first).toHaveAttribute("data-slug", slug);
    }
    await browser.locator("#list-toggle").click();
    await browser.locator('[data-filter="type"]').click();
    await expect(browser).toHaveURL(/layout=list/);
    const path = await browser.evaluate(() => location.pathname + location.search);
    await app.open(path);
    await expect(search).toHaveValue("接口测试");
    await expect(browser.locator(".cards.list")).toBeVisible();
    await expect(browser.locator('[data-filter="type"]')).toHaveAttribute("aria-pressed", "true");
    await search.press("Enter");
    await expect(browser).toHaveURL(/qaskills\/api-testing\/$/);
    await app.open(`/${locale}/qaskills/`);
    await browser.locator('[data-view="recent"]').click();
    await expect(first).toHaveAttribute("data-slug", "api-testing");
  });
  test(`${locale} mobile tasks, saved skills and filters`, async ({ app, browser }) => {
    await browser.setViewport({ width: 390, height: 844 });
    await app.open(`/${locale}/qaskills/`);
    expect(await browser.evaluate(() => document.querySelector(".cards li")!.getBoundingClientRect().top)).toBeLessThan(450);
    await browser.locator('[data-view="tasks"]').click();
    await browser.locator('[data-task="test-case-writing"]').click();
    await expect(browser.locator('[data-output="test-case-writing"]')).toBeVisible();
    await expect(browser.locator("#qaskills-results")).toContainText(locale === "en" ? /^1 skill$/ : /^1 个技能$/);
    const star = browser.locator('[data-skill-item="test-case-writing"] .star');
    await star.click();
    await app.open(`/${locale}/qaskills/?view=saved`);
    await expect(star).toHaveAttribute("aria-pressed", "true");
    await star.click();
    await expect(browser.locator("#no-saved")).toBeVisible();
    await browser.locator('[data-view="all"]').click();
    await browser.locator("#open-filters").click();
    await browser.locator('[data-lifecycle-filter="api-automation"]').click();
    await browser.locator("#show-results").click();
    await expect(browser.locator("#filter-drawer")).toBeHidden();
    await expect(browser.locator("#recommended-skills")).toBeVisible();
    await expect(browser.locator('.cards li:not([hidden])')).toHaveCount(2);
    await browser.locator("#qaskills-active-filters button").click();
    await expect(star).toBeVisible();
  });
}

test("directory shortcuts support keyboard navigation and returning from detail", async ({ app, browser }) => {
  await browser.setViewport({width: 1440, height: 900});
  await app.open("/zh-cn/qaskills/");
  expect(await browser.evaluate(() => document.querySelector(".cards li")!.getBoundingClientRect().top)).toBeLessThan(450);
  await browser.locator('[data-recommended-skill="api-testing"]').click();
  const search = browser.locator("#qaskills-search");
  await expect(search).toHaveValue("接口测试");
  await search.press("ArrowDown");
  const api = browser.locator('a.card[data-slug="api-testing"]');
  await expect(api).toBeFocused();
  await api.press("ArrowUp");
  await expect(search).toBeFocused();
  await search.press("ArrowDown");
  await api.press("Escape");
  await expect(search).toBeFocused();
  await api.click();
  await expect(browser).toHaveURL(/qaskills\/api-testing\/$/);
  await browser.back();
  await expect(search).toHaveValue("接口测试");
  await expect(api).toBeVisible();
  await browser.locator("#qaskills-clear").click();
  await browser.locator('[data-view="stages"]').click();
  await browser.locator('[data-stage-choice="api-automation"]').click();
  await expect(browser.locator('.cards li:not([hidden])')).toHaveCount(2);
  await expect(browser).toHaveURL(/stage=api-automation/);
});

test("directory ignores stale links and keeps filters usable with empty results", async ({ app, browser }) => {
  await browser.setViewport({width: 390, height: 844});
  await app.open("/en/qaskills/?view=unknown&category=old&stage=gone&group=missing&sort=name");
  await expect(browser.locator('[data-view="all"]')).toHaveAttribute("aria-pressed", "true");
  await expect(browser.locator("#sort")).toHaveValue("name");
  const names = await browser.evaluate(() => Array.from(document.querySelectorAll(".cards h3"), node => node.textContent!));
  expect(names).toEqual([...names].sort((a,b) => a.localeCompare(b, "en")));
  await browser.locator("#open-filters").click();
  await browser.locator('[data-filter="plus"]').click();
  await browser.locator("#reset-filters").click();
  await expect(browser.locator('[data-filter="all"]')).toHaveAttribute("aria-pressed", "true");
  await browser.locator("#show-results").click();
  await browser.locator("#qaskills-search").fill("missing-no-such-skill");
  await browser.locator("#browse-tasks").click();
  await expect(browser.locator("#task-guide")).toBeVisible();
  await expect(browser.locator("#qaskills-search")).toHaveValue("");
});

test("directory keeps search and in-page stars usable without local storage", async ({ app, browser }) => {
  await browser.addInitScript(() => {
    for (const key of ["getItem", "setItem"] as const) {
      const original = Storage.prototype[key];
      Object.defineProperty(Storage.prototype, key, {
        value(this: Storage, name: string, ...args: string[]) {
          if (name.startsWith("qa.")) throw new DOMException("Storage blocked", "SecurityError");
          return Reflect.apply(original, this, [name, ...args]);
        },
      });
    }
  });
  await app.open("/en/qaskills/");
  await browser.locator('[data-recommended-skill="bug-reporting"]').click();
  const star = browser.locator('[data-skill-item="bug-reporting"] .star');
  await star.click();
  await browser.locator('[data-view="saved"]').click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await expect(browser.locator("#qaskills-results")).toContainText(/^1 skill$/);
  await star.click();
  await expect(browser.locator("#no-saved")).toBeVisible();
});

test("directory restores a stage link, resets the drawer and supports quick keyboard search", async ({ app, browser }) => {
  await browser.setViewport({width: 390, height: 844});
  await app.open("/zh-cn/qaskills/#lifecycle-path");
  await expect(browser.locator("#lifecycle-path")).toBeVisible();
  await browser.locator('[data-view="all"]').click();
  await browser.locator("#open-filters").click();
  await browser.setViewport({width: 1440, height: 900});
  await expect(browser.locator("#filter-drawer")).toBeHidden();
  await expect(browser.locator("#filter-home aside")).toBeVisible();
  await browser.locator('[data-filter="all"]').press("/");
  await expect(browser.locator("#qaskills-search")).toBeFocused();
  await browser.locator("#qaskills-search").fill("生成测试用例");
  await expect(browser.locator(".cards li:not([hidden]) a").first()).toHaveAttribute("data-slug", "test-case-writing");
});

for (const locale of ["zh-cn", "en"] as const) {
  test(`${locale} directory finds tool-specific skills and recovers a filtered search`, async ({ app, browser }) => {
    await browser.setViewport({width: 390, height: 844});
    await app.open(`/${locale}/qaskills/`);
    const search = browser.locator("#qaskills-search");
    const first = browser.locator(".cards li:not([hidden]) a").first();
    for (const [query, slug] of [
      ["k6 压测", "performance-test-k6"],
      ["JMeter压力测试", "performance-test-jmeter"],
      ["Cypress端到端测试", "ui-test-cypress"],
      ["Newman", "api-test-postman"],
      ["Postman 接口测试", "api-test-postman"],
    ]) {
      await search.fill(query);
      await expect(first).toHaveAttribute("data-slug", slug);
    }
    await expect(first).toContainText("Newman");
    await browser.locator("#open-filters").click();
    await browser.locator('[data-filter="plus"]').click();
    await browser.locator("#show-results").click();
    const expand = browser.locator("#expand-search");
    await expect(expand).toBeVisible();
    await expect(expand).toContainText("(1)");
    await expand.click();
    await expect(search).toHaveValue("Postman 接口测试");
    await expect(first).toHaveAttribute("data-slug", "api-test-postman");
    await expect(browser.locator("#qaskills-empty")).toBeHidden();
    await search.fill("写用例");
    await expect(first).toHaveAttribute("data-slug", "test-case-writing");
    await expect(browser.locator('a.card[data-slug="testcase-writer-plus"]')).toBeVisible();
    await search.fill("zzzz-no-skill-match");
    await expect(browser.locator("#qaskills-empty")).toBeVisible();
    await expect(expand).toBeHidden();
  });
}

test("QA Skills pagination visits every skill once, resets search and preserves page across layouts", { timeout: 180_000 }, async ({ app, browser }) => {
  await browser.setViewport({ width: 1440, height: 900 });
  await app.open("/zh-cn/qaskills/");
  const all = await browser.evaluate(() => [...document.querySelectorAll(".cards a.card")].map(a => a.getAttribute("data-slug")));
  const pageSlugs = () => browser.evaluate(() => [...document.querySelectorAll(".cards li:not([hidden]) a")].map(a => a.getAttribute("data-slug")));
  const next = browser.locator("#next-page");
  const previous = browser.locator("#prev-page");
  await expect(previous).toHaveAttribute("disabled", "");
  const collected = [];
  for (let i = 0; i < Math.ceil(all.length / 12); i++) {
    if (i) await next.click();
    const slugs = await pageSlugs();
    expect(slugs).toEqual(all.slice(i * 12, (i + 1) * 12));
    collected.push(...slugs);
    await expect(browser.locator('#page-numbers [aria-current="page"]')).toContainText(String(i + 1));
  }
  expect(new Set(collected).size).toBe(all.length);
  await expect(next).toHaveAttribute("disabled", "");
  await previous.click();
  await browser.locator("#page-numbers button").first().click();
  await expect(browser).toHaveURL(/qaskills\/$/);
  await browser.locator("#page-numbers button").nth(2).click();
  await expect(browser).toHaveURL(/page=3/);
  await browser.locator("#list-toggle").click();
  expect(await pageSlugs()).toEqual(all.slice(24, 36));
  await browser.locator("#page-size").selectOption({value: "24"});
  expect(await pageSlugs()).toEqual(all.slice(0, 24));
  await next.click();
  await expect(browser.locator("#qaskills-results")).toContainText("25–48");
  await browser.locator("#qaskills-search").fill("Postman 接口测试");
  expect(await pageSlugs()).toEqual(["api-test-postman"]);
  await expect(browser.locator("#skill-pagination")).toBeHidden();
  await browser.locator("#qaskills-clear").click();
  await next.click();
  await browser.locator('[data-filter="type"]').click();
  await expect(previous).toHaveAttribute("disabled", "");
  await browser.locator("#page-size").selectOption({value:"48"});
  expect((await pageSlugs()).length).toBe(48);
});

test("QA Skills mobile pagination restores page, range and location after a detail visit", async ({ app, browser }) => {
  await browser.setViewport({width:390, height:844});
  await app.open("/en/qaskills/?page=2&size=24&layout=list");
  const indicator = browser.locator("#page-indicator");
  await expect(indicator).toBeVisible();
  await expect(indicator).toContainText("2 /");
  await expect(browser.locator("#page-numbers")).toBeHidden();
  await expect(browser.locator("#qaskills-results")).toContainText("25–48");
  await browser.locator("#next-page").click();
  await expect(indicator).toContainText("3 /");
  const top = await browser.evaluate(() => document.querySelector(".cards li:not([hidden])")!.getBoundingClientRect().top);
  expect(top).toBeGreaterThan(100);
  expect(top).toBeLessThan(400);
  const link = browser.locator(".cards li:not([hidden]) a").nth(12);
  const slug = await link.getAttribute("data-slug");
  await browser.evaluate(() => document.querySelectorAll(".cards li:not([hidden]) a")[12].scrollIntoView({block:"center",behavior:"instant"}));
  const scroll = await browser.evaluate(() => scrollY);
  await link.click();
  await expect(browser.locator(".skill-console")).toBeVisible();
  await browser.back();
  await expect(indicator).toContainText("3 /");
  await expect(link).toHaveAttribute("data-slug",slug!);
  await expect.poll(() => browser.evaluate((offset) => Math.abs(scrollY - offset), scroll)).toBeLessThan(10);
  await browser.locator("#prev-page").click();
  await expect(indicator).toContainText("2 /");
  await browser.locator("#sort").selectOption({value:"name"});
  await expect(indicator).toContainText("1 /");
  await app.open("/en/qaskills/?page=-2&size=99");
  await expect(browser.locator("#page-size")).toHaveValue("12");
  await expect(browser).toHaveURL(/qaskills\/$/);
});

test("QA Skills saved and recent pages clamp when a last-page item is removed", async ({ app, browser }) => {
  await app.open("/en/qaskills/");
  await browser.evaluate(() => {
    const slugs = [...document.querySelectorAll(".cards a.card")].slice(0,13).map(a => a.getAttribute("data-slug"));
    for (const key of ["qa.saved", "qa.recent"]) localStorage.setItem(key, JSON.stringify(slugs));
  });
  await app.open("/en/qaskills/?view=recent&page=999");
  await expect(browser.locator(".cards li:not([hidden])")).toHaveCount(1);
  await expect(browser).toHaveURL(/page=2/);
  await browser.locator('[data-view="saved"]').click();
  await expect(browser.locator(".cards li:not([hidden])")).toHaveCount(12);
  await browser.locator("#next-page").click();
  await browser.locator(".cards li:not([hidden]) .star").click();
  await expect(browser.locator("#skill-pagination")).toBeHidden();
  await expect(browser.locator(".cards li:not([hidden])")).toHaveCount(12);
  await expect(browser).toHaveURL(/\?view=saved$/);
});

for (const locale of ["zh-cn", "en"] as const) {
  test(`${locale} QA Skills uses the navigation width on 2K and 4K screens`, async ({ app, browser }) => {
    await app.open(`/${locale}/qaskills/`);
    for (const [width, height, columns] of [[2560,1440,4], [3840,2160,6]] as const) {
      await browser.setViewport({width,height});
      const layout = await browser.evaluate(() => {
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const page = rect(".qaskills-page"), header = rect(".header-shell");
        const cells = [...document.querySelectorAll(".cards li:not([hidden])")].map(el => el.getBoundingClientRect());
        return {width:page.width, left:page.left, headerWidth:header.width, headerLeft:header.left,
          columns:cells.filter(cell => cell.top === cells[0].top).length,
          overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
          count:cells.length};
      });
      expect(Math.abs(layout.width-layout.headerWidth)).toBeLessThan(1);
      expect(Math.abs(layout.left-layout.headerLeft)).toBeLessThan(1);
      expect(layout.width).toBeGreaterThan(2000);
      expect(layout.columns).toBe(columns);
      expect(layout.count).toBe(12);
      expect(layout.overflow).toBeLessThanOrEqual(1);
    }
    await browser.locator("#list-toggle").click();
    const rows = await browser.evaluate(() => [...document.querySelectorAll(".cards li:not([hidden])")].map(el => el.getBoundingClientRect().top));
    expect(new Set(rows).size).toBe(12);
    await browser.locator("#next-page").click();
    await expect(browser.locator("#qaskills-results")).toContainText("13–24");
    await browser.setViewport({width:390,height:844});
    await expect(browser.locator("#open-filters")).toBeVisible();
    expect(await browser.evaluate(() => document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });
}

for (const locale of ["zh-cn", "en"] as const) {
  test(`${locale} skill detail shares favorites and restores directory state`, async ({ app, browser }) => {
    await browser.setViewport({ width: 1440, height: 900 });
    await app.open(`/${locale}/qaskills/?page=2&layout=list`);
    const path = await browser.evaluate(() => location.pathname + location.search);
    const first = browser.locator(".cards li:not([hidden]) a").first();
    const slug = await first.getAttribute("data-slug");
    await first.click();
    await browser.locator("[data-save]").click();
    await expect(browser.locator("[data-save]")).toHaveAttribute("aria-pressed", "true");
    await browser.locator("[data-back]").click();
    await expect(browser.locator(".cards.list")).toBeVisible();
    expect(await browser.evaluate(() => location.pathname + location.search)).toBe(path);
    await browser.locator('[data-view="saved"]').click();
    await expect(first).toHaveAttribute("data-slug", slug!);
    await first.click();
    await browser.locator("[data-save]").click();
    await expect(browser.locator("[data-save]")).toHaveAttribute("aria-pressed", "false");
  });

  test(`${locale} skill detail fits desktop, 2K and 4K`, async ({ app, browser }) => {
    await app.open(`/${locale}/qaskills/requirements-analysis/`);
    for (const width of [1440, 2560, 3840]) {
      await browser.setViewport({ width, height: width === 1440 ? 900 : width * 9 / 16 });
      const layout = await browser.evaluate(() => {
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        return {
          columns: rect(".detail-nav").right < rect(".detail-main").left && rect(".detail-main").right < rect(".quick-home").left,
          visible: rect(".quick-panel .console-button").bottom <= innerHeight,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          width: rect(".skill-console").width,
        };
      });
      expect(layout.columns).toBe(true);
      expect(layout.visible).toBe(true);
      expect(layout.overflow).toBeLessThanOrEqual(1);
      if (width >= 2560) expect(layout.width).toBeGreaterThan(2000);
    }
  });
}

for (const locale of ["zh-cn", "en"] as const) {
  test(`${locale} skill detail keeps steps readable and recommendations distinct`, async ({ app, browser }) => {
    for (const slug of ["requirements-analysis", "daily-testing-workflow"]) {
      await app.open(`/${locale}/qaskills/${slug}/`);
      await expect(browser.locator("#section-problem .skill-facts dd")).toHaveCount(3);
      await expect(browser.locator("#quick-start .skill-facts")).toHaveCount(0);
      await expect(browser.locator(".skill-facts")).toContainText(locale === "zh-cn" ? "中文 / 英文" : "Chinese / English");
      if (slug === "requirements-analysis") {
        await browser.locator(".output-more summary").click();
        await expect(browser.locator(".output-more ol")).toBeVisible();
        await expect(browser.locator("#section-related-skills .output-next-step a")).toHaveAttribute(
          "href", `/${locale}/qaskills/test-strategy/`,
        );
      }
      await browser.locator("#section-how-it-works summary").click();
      for (const width of [390, 1024, 1440, 2560]) {
        await browser.setViewport({ width, height: 900 });
        const result = await browser.evaluate(() => {
          const numbers = Array.from(document.querySelectorAll(".output-sections b, .how-it-works b"));
          const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".output-next-step a, .relation-card"), a => a.href);
          return {
            factRows: new Set(Array.from(document.querySelectorAll(".skill-facts > div"), el => el.getBoundingClientRect().top)).size,
            singleLine: numbers.length > 0 && numbers.every(el => {
              const range = document.createRange();
              range.selectNodeContents(el);
              return range.getClientRects().length === 1;
            }),
            distinct: links.length > 0 && new Set(links).size === links.length,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });
        if (width === 1024) expect([1, 3]).toContain(result.factRows);
        else expect(result.factRows).toBe(width === 390 ? 3 : 1);
        expect(result.singleLine).toBe(true);
        expect(result.distinct).toBe(true);
        expect(result.overflow).toBeLessThanOrEqual(1);
      }
    }
  });
}

for (const [directory, next, results, clear, secondPage] of [
  ["qaskills", "#next-page", "#qaskills-results", "#clear-recent", "qaskills/?utm=a&utm=b&page=2"],
  ["prompts", "#pd-pagination a:last-child", "#pd-count", "#pd-clear-recent", "prompts/page/2/?utm=a&utm=b#pd-results"],
] as const) {
  test(`${directory} directory preserves language links, history and recent sorting`, async ({ app, browser }) => {
    await app.open(`/en/${directory}/?utm=a&utm=b`);
    const origin = new URL(await browser.url()).origin;
    if (directory === "prompts") {
      await expect(browser.locator(next)).toHaveAttribute("href", `/en/${secondPage}`);
    }
    await browser.locator(next).click();
    await expect(browser.locator(results)).toContainText("13–24");
    await expect(browser).toHaveURL(`${origin}/en/${secondPage}`);
    await expect(browser.locator('[data-locale-option][data-lang="zh-cn"]').first()).toHaveAttribute("href", `${origin}/zh-cn/${secondPage}`);
    await browser.back();
    await expect(browser).toHaveURL(`${origin}/en/${directory}/?utm=a&utm=b`);
    await expect(browser.locator(results)).toContainText("1–12");
    await browser.forward();
    await expect(browser.locator(results)).toContainText("13–24");
    await expect(browser).toHaveURL(`${origin}/en/${secondPage}`);
    await browser.evaluate(key => localStorage.setItem(key,JSON.stringify(["api-testing","requirements-analysis"])), directory === "prompts" ? "prompts.recent" : "qa.recent");
    await app.open(`/en/${directory}/?view=recent`);
    const links = browser.locator(directory === "prompts" ? "#pd-cards a" : ".cards li:not([hidden]) a");
    await expect(links.first()).toHaveAttribute("href",/requirements-analysis\/$/);
    await browser.locator(directory === "prompts" ? "#pd-sort" : "#sort").selectOption({value:"name"});
    await expect(links.first()).toHaveAttribute("href",/api-testing\/$/);
    await browser.locator(clear).click();
    await expect(links).toHaveCount(0);
    await expect(browser.locator(directory === "prompts" ? "#pd-empty" : "#no-recent")).toContainText(/appear/);
  });
}

for (const locale of ["zh-cn", "en"]) {
  test(`${locale} directory previews skills without losing the current page or favorites`, async ({ app, browser }) => {
    await browser.setViewport({width: 1440, height: 900});
    await app.open(`/${locale}/qaskills/`);
    const preview = browser.locator('[data-skill-item="requirements-analysis"] .preview');
    await expect(browser.locator("#jump-prev")).toHaveAttribute("disabled", "");
    await browser.locator("#jump-next").click();
    await expect(browser.locator("#qaskills-results")).toContainText("13–24");
    await browser.locator("#list-toggle").click();
    await expect(browser.locator("#list-toggle")).toHaveAttribute("aria-pressed","true");
    await browser.locator("#jump-prev").click();
    await browser.locator("#grid-toggle").click();
    await expect(browser.locator("#grid-toggle")).toHaveAttribute("aria-pressed","true");
    await expect(browser.locator(".cards.list")).toHaveCount(0);
    await preview.click();
    await expect(browser.locator("#peek .peek-details")).toBeVisible();
    await expect(browser.locator("#peek-title")).toContainText(locale === "en" ? "Requirements Analysis" : "需求分析");
    await expect(browser.locator("#peek .peek-input")).toContainText(/\S/);
    await expect(browser.locator("#peek .peek-output")).toContainText(/\S/);
    await expect(browser.locator("#peek .decision-card--yes li").first()).toBeVisible();
    await expect(browser.locator("#peek .peek-actions a")).toHaveAttribute("href",`/${locale}/qaskills/requirements-analysis/`);
    await browser.locator("#peek .keep").click();
    await expect(browser.locator("#peek .keep")).toHaveAttribute("aria-pressed","true");
    await browser.keyboard.press("Escape");
    await expect(preview).toBeFocused();
    await expect(browser.locator("#saved-count")).toContainText("1");
    await browser.locator('[data-view="saved"]').click();
    await preview.click();
    await browser.locator("#peek .keep").click();
    await browser.locator("#peek .dismiss").click();
    await expect(browser.locator("#no-saved")).toBeVisible();
    await expect(browser.locator(".toolbar")).toBeFocused();
  });

  test(`${locale} mobile preview stays on screen and opens the matching guide`, async ({ app, browser }) => {
    await browser.setViewport({width:390,height:844});
    await app.open(`/${locale}/qaskills/`);
    const shortcut = browser.locator('[data-recommended-skill="api-testing"]');
    await shortcut.click();
    await expect(shortcut).toHaveAttribute("aria-pressed","true");
    await browser.locator('[data-skill-item="api-testing"] .preview').click();
    await expect(browser.locator("#peek .peek-details")).toBeVisible();
    const geometry = await browser.evaluate(async () => {
      const dialog = document.querySelector("#peek")!;
      await Promise.all(dialog.getAnimations().map(animation => animation.finished));
      const panel = dialog.getBoundingClientRect();
      const action = document.querySelector("#peek .peek-actions a")!.getBoundingClientRect();
      return {top:panel.top, overflow:Math.max(panel.right-innerWidth,action.bottom-innerHeight)};
    });
    expect(geometry.top).toBeGreaterThan(0);
    expect(geometry.overflow).toBeLessThanOrEqual(1);
    await browser.locator("#peek .peek-actions a").click();
    await expect(browser).toHaveURL(new RegExp(`/${locale}/qaskills/api-testing/$`));
    await app.open(`/${locale}/qaskills/?view=recent`);
    await expect(browser.locator(".cards li:not([hidden]) a")).toHaveAttribute("data-slug","api-testing");
  });
}

test("directory preview failure keeps the guide available and retries on reopen", async ({ app, browser }) => {
  let requests = 0;
  await browser.route(/qaskills\/preview\.json/, route => ++requests === 1 ? route.abort() : route.continue());
  await app.open("/en/qaskills/");
  expect(requests).toBe(0);
  const button = browser.locator(".cards li:not([hidden]) .preview").first();
  await button.click();
  await expect(browser.locator(".peek-error")).toBeVisible();
  await expect(browser.locator(".peek-actions a")).toHaveAttribute("href","/en/qaskills/test-case-writing/");
  await browser.locator("#peek .dismiss").click();
  await button.click();
  await expect(browser.locator(".peek-details")).toBeVisible();
  await browser.keyboard.press("Escape");
  await browser.locator(".cards li:not([hidden]) .preview").nth(1).click();
  await expect(browser.locator("#peek-title")).toContainText("Requirements Analysis");
  await expect(browser.locator(".peek-details")).toBeVisible();
  expect(requests).toBe(2);
});

test("Skills on small phones keeps full-width cards and all toolbar controls usable", async ({ app, browser }) => {
  for (const lang of ["en", "zh-cn"]) {
    await browser.setViewport({ width: 320, height: 800 });
    await app.open(`/${lang}/qaskills/`);
    for (const width of [320, 375, 390]) {
      await browser.setViewport({ width, height: 800 });
      const metrics = await browser.evaluate(() => {
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const filter = rect("#open-filters");
        const sort = rect("#sort");
        const switcher = rect(".switcher");
        const label = document.createRange();
        label.selectNodeContents(document.querySelector("#qaskills-results")!);
        return {
          gap: rect(".directory-layout").width - rect(".cards li:not([hidden])").width,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          toolbar: filter.height >= 44 && filter.right <= sort.left && sort.right <= switcher.left,
          sortWidth: sort.width,
          labelGap: rect(".page-size").left - label.getBoundingClientRect().right,
        };
      });
      expect(metrics.gap).toBeLessThanOrEqual(1);
      expect(metrics.overflow).toBeLessThanOrEqual(1);
      expect(metrics.toolbar).toBe(true);
      expect(metrics.sortWidth).toBeGreaterThanOrEqual(84);
      expect(metrics.labelGap).toBeGreaterThan(0);
    }
  }
});

test("Skills keeps search accessible on scroll and returns focus with the site control", async ({ app, browser }) => {
  await browser.setViewport({ width: 1440, height: 800 });
  await app.open("/en/qaskills/");
  await browser.evaluate(() => window.scrollTo({ top: 650, behavior: "instant" }));
  await expect(browser.locator(".qaskills-page.raised .search")).toBeVisible();
  const top = browser.locator("#scroll-to-top.visible");
  await expect(top).toBeVisible();
  await top.click();
  await expect(browser.locator("#qaskills-search")).toBeFocused();
  await expect(browser.locator(".qaskills-page.raised")).toHaveCount(0);
  await expect.poll(() => browser.evaluate(() => window.scrollY)).toBe(0);
});

test("Skills shows the save and removal notices when toggling a favorite", async ({ app, browser }) => {
  await app.open("/en/qaskills/");
  const star = browser.locator(".cards li:not([hidden]) .star").first();
  await expect(star).toHaveAttribute("aria-pressed", "false");

  // 通知仅展示 1.5 秒。点击前记录展示期间的文案，避免 CI 在提示消失后才开始读取。
  await browser.evaluate(() => {
    const notice = document.querySelector('.notice[role="status"]')!;
    const messages: string[] = [];
    (window as Window & { __savedNotices?: string[] }).__savedNotices = messages;
    new MutationObserver(() => {
      if (notice.classList.contains("show")) messages.push(notice.textContent!.trim());
    }).observe(notice, { childList: true, attributes: true, attributeFilter: ["class"] });
  });
  const messages = () => browser.evaluate(() =>
    (window as Window & { __savedNotices?: string[] }).__savedNotices ?? [],
  );
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  expect(await messages()).toEqual(["Saved"]);
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "false");
  expect(await messages()).toEqual(["Saved", "Removed from saved"]);
});
