import { test } from "@e2e-dev/web";
import { expect } from "e2e";

function plusDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

test("calendar saves date and draft state and reloads the real fixture", async ({ app, browser, screen }) => {
  await app.open("/");
  await expect(screen.getByRole("heading", { name: "博客排期" })).toBeVisible();
  await browser.locator("#search").fill("可调整草稿");
  const form = browser.locator('form[data-article-id="adjust.mdx"]');
  await expect(form).toBeVisible();
  const date = browser.locator('form[data-article-id="adjust.mdx"] input[name="date"]');
  const draft = browser.locator('form[data-article-id="adjust.mdx"] select[name="draft"]');
  const original = await date.getAttribute("value");
  const next = plusDays(original!, 14);
  await date.fill(next);
  await draft.selectOption({ value: "false" });
  await browser.locator('form[data-article-id="adjust.mdx"] button[type="submit"]').click();
  await expect(browser.locator("#feedback")).toContainText("已保存");
  await app.open("/");
  await browser.locator("#search").fill("可调整草稿");
  await expect(browser.locator('form[data-article-id="adjust.mdx"] input[name="date"]')).toHaveValue(next);
  await expect(browser.locator('form[data-article-id="adjust.mdx"] select[name="draft"]')).toHaveValue("false");
});

test("a non-draft article can be found again using all articles", async ({ app, browser }) => {
  await app.open("/");
  await browser.locator("#search").fill("筛选后恢复");
  await browser.locator('form[data-article-id="recover.mdx"] select[name="draft"]').selectOption({ value: "false" });
  await browser.locator('form[data-article-id="recover.mdx"] button[type="submit"]').click();
  await expect(browser.locator("#feedback")).toContainText("已保存");
  await app.open("/");
  await browser.locator("#search").fill("筛选后恢复");
  await expect(browser.locator("#empty")).toBeVisible();
  await browser.locator("#scope").selectOption({ value: "all" });
  await expect(browser.locator('form[data-article-id="recover.mdx"] select[name="draft"]')).toHaveValue("false");
});

test("missing translations and divergent states are visible", async ({ app, browser }) => {
  await app.open("/");
  await browser.locator("#search").fill("仅有中文版");
  await expect(browser.locator("#day-items")).toContainText("缺少英文版本");
  await browser.locator("#search").fill("状态不一致");
  await expect(browser.locator("#day-items")).toContainText("草稿状态不一致");
  const mismatch = browser.locator('form[data-article-id="mismatch.mdx"] select[name="draft"]');
  await expect(mismatch).toHaveValue("");
  await mismatch.selectOption({ value: "false" });
  await browser.locator('form[data-article-id="mismatch.mdx"] button[type="submit"]').click();
  await expect(browser.locator("#feedback")).toContainText("已保存");
  await expect(browser.locator("#day-items")).not.toContainText("草稿状态不一致");
  await expect(browser.locator('form[data-article-id="mismatch.mdx"] select[name="draft"]')).toHaveValue("false");
});

test("weekends and crowded dates are visible without moving an article automatically", async ({ app, browser }) => {
  await app.open("/");
  await expect(browser.locator("#day-warning")).toContainText("篇文章");
  await browser.locator("#search").fill("周末提示");
  const date = browser.locator('form[data-article-id="weekend.mdx"] input[name="date"]');
  const original = await date.getAttribute("value");
  const start = new Date(`${original}T00:00:00.000Z`);
  const saturday = plusDays(original!, (6 - start.getUTCDay() + 7) % 7 || 7);
  await date.fill(saturday);
  await expect(browser.locator('form[data-article-id="weekend.mdx"] .edit-warning')).toContainText("周末");
  await app.open("/");
  await browser.locator("#search").fill("周末提示");
  await expect(browser.locator('form[data-article-id="weekend.mdx"] input[name="date"]')).toHaveValue(original!);
});

test("shows a readable error when the schedule cannot be loaded", async ({ app, browser }) => {
  await browser.route("**/api/articles", async (route) => {
    await route.fulfill({ status: 503, contentType: "application/json", body: '{"error":"读取失败"}' });
  });
  await app.open("/");
  await expect(browser.locator("#load-error")).toContainText("读取失败");
});

test("month navigation, no results and narrow screens remain usable", async ({ app, browser }) => {
  await browser.setViewport({ width: 390, height: 844 });
  await app.open("/");
  const month = await browser.locator("#month-label").textContent();
  await browser.locator("#next-month").click();
  expect(await browser.locator("#month-label").textContent()).not.toBe(month);
  await browser.locator("#previous-month").click();
  expect(await browser.locator("#month-label").textContent()).toBe(month);
  await browser.locator("#search").fill("zzzz-no-matching-blog");
  await expect(browser.locator("#empty")).toBeVisible();
  const widths = await browser.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client + 1);
});
