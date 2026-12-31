import { test } from "@e2e-dev/web";
import { expect } from "e2e";

const locales = ["en", "zh-cn"] as const;
const mainPaths = ["/", "/blog/", "/qaskills/", "/archive/", "/sponsor/", "/series/", "/tags/"] as const;

function normalizePath(path: string): string {
  return path.replace(/\/+$/, "/");
}

test.describe("SEO metadata and crawl surfaces", () => {
  for (const locale of locales) {
    for (const path of mainPaths) {
      test(`${locale}${path} has a title and useful description`, async ({ app, browser }) => {
        await app.open(`/${locale}${path}`);

        const title = await browser.title();
        const description = await browser.locator('meta[name="description"]').getAttribute("content");
        expect(title.trim().length).toBeGreaterThan(0);
        expect(description?.trim().length ?? 0).toBeGreaterThan(10);
      });

    }

    test(`${locale} homepage exposes social preview metadata and the document language`, async ({ app, browser }) => {
      await app.open(`/${locale}/`);

      await expect(browser.locator("html")).toHaveAttribute("lang", locale === "en" ? /^en/i : /^zh/i);
      for (const selector of [
        'meta[property="og:title"]',
        'meta[property="og:description"]',
        'meta[property="og:image"]',
        'meta[name="twitter:card"]',
        'meta[name="twitter:title"]',
      ]) {
        const value = await browser.locator(selector).getAttribute("content");
        expect(value?.trim().length ?? 0).toBeGreaterThan(0);
      }
    });
  }

  test("QA Skills detail prototype is excluded from indexing", async ({ app, browser }) => {
    await app.open("/en/qaskills/detail-prototype/?variant=a");
    await expect(browser.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex, nofollow/i);
  });

  test("both blog indexes link to detail pages with structured data", async ({ app, browser, screen }) => {
    for (const locale of locales) {
      await app.open(`/${locale}/blog/`);
      const firstPost = browser.locator(`main a[href*='/${locale}/blog/']`).first();
      await expect(firstPost).toBeVisible();
      const href = await firstPost.getAttribute("href");
      expect(href).toBeTruthy();

      await app.open(String(href));
      await expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await browser.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0);
    }
  });

  test("localized home and representative detail pages have canonical and alternate links", async ({ app, browser }) => {
    for (const locale of locales) {
      const path = `/${locale}/`;
      await app.open(path);
      const canonical = await browser.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBeTruthy();
      expect(normalizePath(new URL(String(canonical), "https://inaodeng.com").pathname)).toBe(path);
      await expect(browser.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(1);
      const englishAlternates = await browser.locator('link[rel="alternate"][hreflang="en"]').count();
      const englishUsAlternates = await browser.locator('link[rel="alternate"][hreflang="en-US"]').count();
      expect(englishAlternates + englishUsAlternates).toBeGreaterThan(0);
      await expect(browser.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
    }

    const routes = [
      "/en/blog/ai-testing/awesome-qa-skills/awesome-qa-skills-test-strategy-review/",
      "/zh-cn/AIWiki/",
    ];
    for (const route of routes) {
      await app.open(route);
      if (route === "/zh-cn/AIWiki/") {
        const firstTerm = browser.locator("main a[href*='/zh-cn/AIWiki/']").first();
        await expect(firstTerm).toBeVisible();
        const href = await firstTerm.getAttribute("href");
        expect(href).toBeTruthy();
        await app.open(String(href));
        const expectedPath = new URL(String(href), "https://inaodeng.com").pathname;
        const canonical = await browser.locator('link[rel="canonical"]').getAttribute("href");
        expect(canonical).toBeTruthy();
        expect(normalizePath(new URL(String(canonical), "https://inaodeng.com").pathname)).toBe(normalizePath(expectedPath));
        await expect(browser.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(1);
        await expect(browser.locator('link[rel^="alternate"][hreflang^="en"]')).toHaveCount(1);
        await expect(browser.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
        continue;
      }

      const canonical = await browser.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBeTruthy();
      expect(normalizePath(new URL(String(canonical), "https://inaodeng.com").pathname)).toBe(normalizePath(route));
      await expect(browser.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(1);
      await expect(browser.locator('link[rel^="alternate"][hreflang^="en"]')).toHaveCount(1);
      await expect(browser.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
    }
  });

  test("reviewed tag aliases resolve to canonical archives in both languages", async ({ app, browser, screen }) => {
    const cases = [
      { oldPath: "/en/tags/Automation%20Testing/", canonical: "/en/tags/Test%20Automation/", title: "#Test Automation" },
      { oldPath: "/en/tags/Testing%20Strategy/", canonical: "/en/tags/Test%20Strategy/", title: "#Test Strategy" },
      { oldPath: "/zh-cn/tags/AI%E6%B5%8B%E8%AF%95/", canonical: "/zh-cn/tags/AI%20%E6%B5%8B%E8%AF%95/", title: "#AI 测试" },
      { oldPath: "/zh-cn/tags/探索式测试/", canonical: "/zh-cn/tags/%E6%8E%A2%E7%B4%A2%E6%80%A7%E6%B5%8B%E8%AF%95/", title: "#探索性测试" },
    ];

    for (const { oldPath, canonical, title } of cases) {
      await app.open(oldPath);
      await expect(browser).toHaveURL(new RegExp(`${canonical}$`));
      await expect(screen.getByRole("heading", { level: 1 })).toHaveText(title);
      await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://inaodeng.com${canonical}`);
    }
  });

  test("standalone tag topics stay indexable while duplicate Skill archives are noindex", async ({ app, browser }) => {
    await app.open("/en/tags/API%20Contract%20Testing/");
    await expect(browser.locator('meta[name="robots"]')).toHaveAttribute("content", /^noindex, follow$/i);
    await expect(browser.locator("link[hreflang]")).toHaveCount(0);
    await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://inaodeng.com/en/tags/API%20Contract%20Testing/");
    await app.open("/zh-cn/tags/API%20%E5%A5%91%E7%BA%A6%E6%B5%8B%E8%AF%95/");
    await expect(browser.locator('meta[name="robots"]')).toHaveAttribute("content", /^noindex, follow$/i);
    await expect(browser.locator("link[hreflang]")).toHaveCount(0);

    await app.open("/en/tags/LLM%20Testing/");
    await expect(browser.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow$/i);
    await expect(browser.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveAttribute("href", "https://inaodeng.com/zh-cn/tags/LLM%20%E6%B5%8B%E8%AF%95/");
  });

  for (const [lang, tag] of [
    ["en", "API Pagination Testing"], ["zh-cn", "API 分页测试"],
    ["en", "Requirement Consistency Analysis"], ["zh-cn", "需求一致性分析"],
    ["en", "Risk-Based Testing"], ["zh-cn", "基于风险的测试"],
    ["en", "Metamorphic Testing"], ["zh-cn", "蜕变测试设计"],
  ]) {
    test(`${lang} retains the indexable tag archive for ${tag}`, async ({ app, browser }) => {
      const path = `/${lang}/tags/${encodeURIComponent(tag)}/`;
      await app.open(path);
      await expect(browser.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow$/i);
      await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://inaodeng.com${path}`);
    });
  }

  test("localhost does not load Counterscale and its production host allowlist remains explicit", async ({ app, browser }) => {
    await app.open("/zh-cn/");

    await expect(browser.locator("#counterscale-script")).toHaveCount(0);
    const scripts = await browser.locator("script").allTextContents();
    const policy = scripts.find((text) => text.includes("counterscale-script") && text.includes("shouldLoadCounterscale"));
    if (policy) {
      expect(policy).toContain("allowedHosts.includes(hostname)");
      expect(policy).toContain("blockedHosts.includes(hostname)");
      expect(policy).toContain("inaodeng.com");
      expect(policy).toContain("www.inaodeng.com");
    }
  });

  test("robots.txt points to the sitemap and the sitemap keeps valid bilingual Wiki URLs", async ({ app, browser }) => {
    const robotsWait = browser.waitForResponse(/\/robots\.txt(?:\?.*)?$/);
    await app.open("/robots.txt");
    const robots = await robotsWait;
    expect(robots.status).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("Sitemap:");
    expect(robotsText).toContain("/sitemap-index.xml");

    const sitemapWait = browser.waitForResponse(/\/sitemap-0\.xml(?:\?.*)?$/);
    await app.open("/sitemap-0.xml");
    const sitemap = await sitemapWait;
    expect(sitemap.status).toBe(200);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain("<loc>https://inaodeng.com/en/wiki/</loc>");
    expect(sitemapText).toContain("<loc>https://inaodeng.com/en/wiki/a-b-testing/</loc>");
    expect(sitemapText).toContain("<loc>https://inaodeng.com/zh-cn/wiki/a-b-testing/</loc>");
    expect(sitemapText).not.toMatch(/\/zh-cn\/wiki\/wiki\//i);
    expect(sitemapText).not.toMatch(/\/zh-cn\/wiki\/[^<]+\.md\//i);
    expect(sitemapText).not.toMatch(/<loc>https:\/\/inaodeng\.com\/zh-cn\/wiki\/[^<]*[A-Z][^<]*<\/loc>/);
  });

  test("homepage JSON-LD parses and includes a WebSite entity", async ({ app, browser }) => {
    await app.open("/en/");
    const contents = await browser.locator('script[type="application/ld+json"]').allTextContents();
    expect(contents.length).toBeGreaterThan(0);
    const schemas = contents.map((content) => JSON.parse(content) as { [key: string]: unknown });
    expect(schemas.some((schema) => schema["@type"] === "WebSite")).toBe(true);
  });
});

for (const locale of locales) {
  test(`${locale} QA Skill Library connects the first page to localized skill guides`, async ({ app, browser }) => {
    const path = `/${locale}/qaskills/`;
    const library = `https://inaodeng.com${path}`;
    const readSchemas = async () => (await browser.locator('script[type="application/ld+json"]').allTextContents())
      .map(json => JSON.parse(json));
    await app.open(path);
    expect(await browser.title()).toContain(locale === "zh-cn" ? "QA Skills 软件测试技能库" : "QA Skills Library");
    const schemas = await readSchemas();
    const collection = schemas.find(schema => schema["@type"] === "CollectionPage");
    const list = schemas.find(schema => schema["@type"] === "ItemList");
    expect(collection.mainEntity["@id"]).toBe(list["@id"]);
    expect(collection.name).toBe(await browser.title());
    expect(collection.image).toBe(library + "og/library.jpg");
    await expect(browser.locator('meta[property="og:image"]')).toHaveAttribute("content", collection.image);
    expect(list.numberOfItems).toBe(await browser.locator("a.card[data-slug]").count());
    expect(collection.description).toContain(String(list.numberOfItems));
    const visible = await browser.evaluate(() => Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".cards li:not([hidden]) a.card"), a => a.pathname,
    ));
    expect(list.itemListElement.map((item: {url: string}) => new URL(item.url).pathname)).toEqual(visible);

    const guidePath = path + "requirements-analysis/";
    await app.open(guidePath);
    const title = await browser.title();
    expect(title).toContain(locale === "zh-cn" ? "需求分析 QA Skill" : "Requirements Analysis QA Skill");
    await expect(browser.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(browser.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
    const article = (await readSchemas()).find(schema => schema["@type"] === "TechArticle");
    expect(article.headline).toBe(title);
    expect(article.dateModified).toBeUndefined();
    expect(article.image).toBe(library + "og/requirements-analysis.jpg");
    await expect(browser.locator('meta[property="og:image"]')).toHaveAttribute("content", article.image);
    expect(article.description).toContain("PRD");
    expect(article.about.identifier).toBe("requirements-analysis");
    expect(article.isPartOf["@id"]).toBe(collection["@id"]);
    expect(article.isPartOf.url).toBe(library);
    await expect(browser.locator("[data-back]")).toHaveAttribute("href", path);
  });
}

for (const locale of locales) {
  test(`${locale} stage guides link the directory to localized, indexable test tasks`, async ({ app, browser }) => {
    const library = `/${locale}/qaskills/`;
    await app.open(library);
    await expect(browser.locator(".stage-guides a")).toHaveCount(6);
    await browser.locator('.stage-guides a[href$="/api-automation/"]').click();
    await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://inaodeng.com${library}stages/api-automation/`);
    await expect(browser.locator("article.stage li a").first()).toHaveAttribute("href", library + "api-testing/");
    await browser.locator('article.stage a[href*="?stage="]').click();
    await expect(browser.locator('[data-lifecycle-filter="api-automation"]')).toHaveAttribute("aria-pressed", "true");
    await expect(browser.locator('a.card[data-slug="api-testing"]')).toBeVisible();
    await expect(browser.locator('a.card[data-slug="test-case-writing"]')).toBeHidden();
  });
}
