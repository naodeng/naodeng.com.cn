import { test } from "@e2e-dev/web";
import { expect } from "e2e";

const examples = [
  ["test-case-writing", "qaskills/test-case-reviewer"],
  ["test-case-reviewer", "qaskills/test-case-writing"],
  ["metamorphic-testing", "AIWiki/metamorphic-testing-ai"],
] as const;

for (const lang of ["zh-cn", "en"]) {
  for (const [slug, destination] of examples) {
    for (const width of [390, 1280]) {
      test(`${lang} ${slug} gives a copyable example and a local next step at ${width}px`, async ({ app, browser }) => {
        await browser.setViewport({ width, height: 844 });
        await app.open(`/${lang}/qaskills/${slug}/`);
        const example = browser.locator("#section-real-example");
        await expect(example).toBeVisible();
        const prompt = await browser.locator("#section-real-example button[data-copy]").getAttribute("data-copy");
        // 直接读取 DOM，保留命令和输入之间的空行。
        const visiblePrompt = await browser.evaluate(() => {
          const panel = document.querySelector("#section-real-example")!;
          return panel.querySelector("code")!.textContent + "\n\n" +
            panel.querySelector(".example-step p")!.textContent;
        });
        expect(prompt).toBe(visiblePrompt);
        expect(prompt).toContain(`@skill ${slug}\n\n`);
        await expect(browser.locator("#section-real-example li")).toHaveCount(3);
        await expect(browser.locator("#section-real-example a")).toHaveAttribute("href", `/${lang}/${destination}/`);
        expect(await browser.evaluate(() => {
          const el = document.querySelector("#section-real-example")!;
          return el.scrollWidth <= el.clientWidth + 1;
        })).toBe(true);
      });
    }
  }
}

for (const lang of ["zh-cn", "en"]) {
  const zh = lang === "zh-cn";
  const pages = [
    ["wiki/jest", zh ? "Jest 安装教程" : "How to Install Jest"],
    ["AIWiki/qwen", zh ? "Qwen 是什么" : "What Is Qwen"],
    ["guild/api-testing/postman/data-driven", zh ? "Postman 数据驱动测试：" : "Postman Data-Driven Testing With JSON"],
  ];
  for (const [path, title] of pages) {
    test(`${lang} ${path} uses a search title and keeps the short article heading`, async ({ app, browser }) => {
      await app.open(`/${lang}/${path}/`);
      expect(await browser.title()).toContain(title);
      const heading = browser.locator("main h1").first();
      await expect(heading).toBeVisible();
      expect(await heading.textContent()).not.toContain(title);
    });
  }
}
