import { test } from "@e2e-dev/web";
import { expect } from "e2e";

const locales = ["zh-cn", "en"] as const;

const copyFor = (locale: (typeof locales)[number]) => locale === "zh-cn"
  ? {
      headline: "支持软件测试同学持续写作与开源",
      firstTier: "¥18 · 一杯咖啡",
      secondTier: "¥38 · 持续更新",
      nameFallback: "[您的称呼]",
      noteCopied: "已复制致谢留言",
      noteFailed: "复制失败，请手动复制",
      wechatAlt: "微信支付二维码",
      alipayAlt: "支付宝二维码",
    }
  : {
      headline: "Support independent QA writing and open source",
      firstTier: "¥18 · Coffee",
      secondTier: "¥38 · Updates",
      nameFallback: "[your name]",
      noteCopied: "Thank-you note copied",
      noteFailed: "Copy failed, copy manually",
      wechatAlt: "WeChat Pay QR code",
      alipayAlt: "Alipay QR code",
    };

for (const locale of locales) {
  const copy = copyFor(locale);
  const path = `/${locale}/sponsor/`;

  test(`${locale} support page keeps the transparency board, channels, and FAQ`, async ({ app, browser, screen }) => {
    await app.open(path);

    await expect(screen.getByRole("heading", { level: 1, name: copy.headline })).toBeVisible();
    await expect(browser.locator(".sponsor-eyebrow")).toContainText("INDEPENDENT");
    await expect(browser.locator(".sponsor-pill")).toHaveCount(3);

    await expect(browser.locator(".sponsor-allocation")).toBeVisible();
    await expect(browser.locator(".allocation-item")).toHaveCount(4);
    const percentages = await browser.locator(".allocation-item__percent").allTextContents();
    expect(percentages.map((value) => Number.parseInt(value, 10))).toEqual([45, 30, 15, 10]);
    expect(percentages.reduce((sum, value) => sum + Number.parseInt(value, 10), 0)).toBe(100);
    const barWidths = await browser.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>(".allocation-item__bar"), (bar) => bar.style.width),
    );
    expect(barWidths).toEqual(["45%", "30%", "15%", "10%"]);

    await expect(browser.locator(".region-tab")).toHaveCount(2);
    await expect(browser.locator(".qr-card")).toHaveCount(2);
    await expect(browser.locator(".qr-card img")).toHaveCount(2);
    await expect(browser.locator(".tier-tab")).toHaveCount(3);
    await expect(browser.locator("[data-note-preview]")).toBeVisible();
    await expect(browser.locator(".sponsor-detail-card")).toHaveCount(2);
    await expect(browser.locator(".faq-card")).toHaveCount(3);
    await expect(browser.locator(".sponsor-thanks")).toBeVisible();
  });

  test(`${locale} support page exposes real payment channels and QR codes`, async ({ app, browser }) => {
    await app.open(path);

    const qrSources = await browser.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>(".qr-card img"), (image) => ({
        src: image.getAttribute("src"),
        alt: image.getAttribute("alt"),
        width: image.getAttribute("width"),
        height: image.getAttribute("height"),
      })),
    );
    expect(qrSources).toEqual([
      { src: "/images/wechat-qr-code.png", alt: copy.wechatAlt, width: "828", height: "1124" },
      { src: "/images/alipay-qr-code.png", alt: copy.alipayAlt, width: "1200", height: "1800" },
    ]);

    const paymentLinks = await browser.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>(".channel-card a"), (link) => ({
        href: link.getAttribute("href"),
        target: link.getAttribute("target"),
        rel: link.getAttribute("rel"),
      })),
    );
    expect(paymentLinks).toEqual([
      { href: "https://afdian.com/a/inaodeng", target: "_blank", rel: "noopener noreferrer" },
      { href: "https://www.buymeacoffee.com/naodeng", target: "_blank", rel: "noopener noreferrer" },
      { href: "https://ko-fi.com/naodeng", target: "_blank", rel: "noopener noreferrer" },
    ]);
  });

  test(`${locale} support page switches between domestic and international channels`, async ({ app, browser }) => {
    await app.open(path);

    const cnPanel = browser.locator('[data-region-panel="cn"]');
    const intlPanel = browser.locator('[data-region-panel="intl"]');
    await expect(cnPanel).toBeVisible();
    await expect(intlPanel).toBeHidden();
    await expect(browser.locator('[data-region-tab="cn"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator('[data-region-tab="intl"]')).toHaveAttribute("aria-pressed", "false");

    await browser.locator('[data-region-tab="intl"]').click();
    await expect(browser.locator('[data-region-tab="intl"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator('[data-region-tab="cn"]')).toHaveAttribute("aria-pressed", "false");
    await expect(intlPanel).toBeVisible();
    await expect(cnPanel).toBeHidden();

    const cnTab = browser.locator('[data-region-tab="cn"]');
    await cnTab.focus();
    await cnTab.press("Enter");
    await expect(cnPanel).toBeVisible();
    await expect(cnTab).toHaveAttribute("aria-pressed", "true");
  });

  test(`${locale} support page builds the thank-you note from tier and name`, async ({ app, browser }) => {
    await app.open(path);

    const note = browser.locator("[data-note-preview]");
    await expect(note).toContainText(copy.firstTier);
    await expect(note).toContainText(copy.nameFallback);

    await browser.locator(`[data-tier="${copy.secondTier}"]`).click();
    await expect(browser.locator(`[data-tier="${copy.secondTier}"]`)).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator(`[data-tier="${copy.firstTier}"]`)).toHaveAttribute("aria-pressed", "false");
    await expect(note).toContainText(copy.secondTier);

    await browser.locator("[data-supporter-name]").fill(locale === "zh-cn" ? "测试同学小李" : "Alex from QA");
    await expect(note).toContainText(locale === "zh-cn" ? "测试同学小李" : "Alex from QA");
    await expect(note).not.toContainText(copy.nameFallback);

    await browser.locator("[data-supporter-name]").fill("");
    await expect(note).toContainText(copy.nameFallback);
  });

  test(`${locale} support copy button copies the generated note`, async ({ app, browser }) => {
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

    const noteText = await browser.locator("[data-note-preview]").textContent();
    await browser.locator("[data-copy-note]").click();
    await expect(browser.locator("[data-copy-label]")).toHaveText(copy.noteCopied);
    await expect(browser.locator("[data-copy-status]")).toHaveText(copy.noteCopied);
    const copied = await browser.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText ?? "");
    expect(copied).toBe((noteText ?? "").trim());
  });

  test(`${locale} support copy button fails safely when the clipboard is blocked`, async ({ app, browser }) => {
    await browser.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
      });
      Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });
    });
    await app.open(path);

    await browser.locator("[data-copy-note]").click();
    await expect(browser.locator("[data-copy-label]")).toHaveText(copy.noteFailed);
    await expect(browser.locator("[data-copy-status]")).toHaveText(copy.noteFailed);
  });

  test(`${locale} support page grids adapt without horizontal overflow`, async ({ app, browser }) => {
    await app.open(path);
    for (const [width, expected] of [
      [390, { hero: 1, workbench: 1, channels: 1, details: 1, faq: 1 }],
      [768, { hero: 1, workbench: 1, channels: 3, details: 2, faq: 3 }],
      [1024, { hero: 12, workbench: 12, channels: 3, details: 2, faq: 3 }],
      [1440, { hero: 12, workbench: 12, channels: 3, details: 2, faq: 3 }],
      [2048, { hero: 12, workbench: 12, channels: 3, details: 2, faq: 3 }],
    ] as const) {
      await browser.setViewport({ width, height: 900 });
      const layout = await browser.evaluate(() => {
        const columns = (selector: string) =>
          getComputedStyle(document.querySelector(selector)!).gridTemplateColumns.split(" ").length;
        return {
          hero: columns(".sponsor-hero__grid"),
          workbench: columns(".sponsor-workbench"),
          channels: columns("#sponsor-panel-cn"),
          details: columns(".sponsor-details"),
          faq: columns(".faq-grid"),
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });
      const { pageWidth, viewportWidth, ...counts } = layout;
      expect(counts).toEqual(expected);
      expect(pageWidth).toBeLessThanOrEqual(viewportWidth + 1);
    }
  });

  test(`${locale} support page theming and motion feedback follow the site system`, async ({ app, browser }) => {
    await app.open(path);
    const readSurfaces = () => browser.evaluate(() => {
      const backgroundColor = (selector: string) =>
        getComputedStyle(document.querySelector(selector)!).backgroundColor;
      return {
        theme: document.documentElement.dataset.theme,
        hero: backgroundColor(".sponsor-hero"),
        card: backgroundColor(".sponsor-channels"),
        cardBorder: getComputedStyle(document.querySelector(".sponsor-channels")!).borderTopColor,
        activeTab: backgroundColor('[data-region-tab="cn"]'),
        note: backgroundColor("[data-note-preview]"),
        backdrop: getComputedStyle(document.querySelector(".sponsor-hero")!).backdropFilter,
      };
    });

    const light = await readSurfaces();
    expect(light).toMatchObject({
      theme: "light",
      hero: "rgb(250, 249, 246)",
      card: "rgb(255, 255, 255)",
      cardBorder: "rgb(185, 207, 203)",
      activeTab: "rgb(23, 107, 117)",
      note: "rgb(241, 245, 243)",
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
      cardBorder: "rgb(77, 104, 108)",
      activeTab: "rgb(18, 204, 216)",
      note: "rgb(32, 43, 47)",
    });

    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open(path);
    const motion = await browser.evaluate(() => ({
      guide: getComputedStyle(document.querySelector(".sponsor-eyebrow__rule")!).animationName,
      tab: getComputedStyle(document.querySelector(".region-tab")!).transitionDuration,
    }));
    expect(motion.guide).toBe("none");
    expect(motion.tab).toBe("0s");
  });
}
