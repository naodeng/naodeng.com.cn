// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { setupPreview } from "@/components/qaskills/preview";

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

function mount() {
  document.body.innerHTML = `<main class="qaskills-page" data-save="Save">
    <div class="toolbar" tabindex="-1"></div>
    <a data-title="API" data-slug="api" href="/en/qaskills/api/"><img src="/api.webp"><small>api</small><p>Intro</p></a>
    <button id="trigger"></button><button id="star" aria-pressed="false" aria-label="Save API"></button>
    <dialog data-src="/en/qaskills/preview.json">
      <button class="dismiss"></button><div class="peek-main"><div class="identity"><img><small></small><h3 id="peek-title"></h3></div>
      <p class="peek-intro"></p><p class="peek-loading"></p><p class="peek-error"></p>
      <div class="peek-details"><p class="peek-input"></p><p class="peek-output"></p>
      <div class="decision-card--yes"><ul></ul></div><div class="decision-card--no"><b></b><ul></ul></div></div></div>
      <div class="peek-actions"><button class="keep"><span></span></button><a></a></div>
    </dialog></main>`;
  const dialog = document.querySelector("dialog")!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
    dialog.dispatchEvent(new Event("close"));
  };
  const star = document.querySelector<HTMLButtonElement>("#star")!;
  star.onclick = () => {
    star.ariaPressed = String(star.ariaPressed !== "true");
  };
  const trigger = document.querySelector<HTMLButtonElement>("#trigger")!;
  const link = document.querySelector("a")!;
  const open = setupPreview(dialog, "Saved");
  return { dialog, trigger, star, link, show: () => open(trigger, link, star) };
}

it("retries HTTP errors, renders safe text and keeps selection and focus in sync", async () => {
  const { dialog, trigger, star, link, show } = mount();
  const record = {
    input: "Input",
    output: "Output",
    recommended: ["<b>Text</b>"],
    avoid: ["Example"],
    avoidLabel: "Avoid",
  };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 503 })
    .mockResolvedValue({
      ok: true,
      json: () => ({ api: record, other: { ...record, avoid: [] } }),
    });
  vi.stubGlobal("fetch", fetch);
  await show();
  expect(dialog.querySelector<HTMLElement>(".peek-error")?.hidden).toBe(false);
  expect(dialog.querySelector("a")?.getAttribute("href")).toBe(
    link.getAttribute("href"),
  );
  dialog.close();
  await show();
  expect(dialog.querySelector(".decision-card--yes li")?.textContent).toBe(
    "<b>Text</b>",
  );
  expect(dialog.querySelector(".decision-card--yes b")).toBeNull();
  expect(dialog.querySelector(".decision-card--no li")?.textContent).toBe(
    "Example",
  );
  dialog.querySelector<HTMLButtonElement>("button.keep")!.click();
  expect(star.ariaPressed).toBe("true");
  expect(dialog.querySelector(".keep span")?.textContent).toBe("Saved");
  Object.defineProperty(trigger, "offsetWidth", { value: 44 });
  dialog.click();
  expect(dialog.open).toBe(true);
  dialog.dispatchEvent(new MouseEvent("click", { clientX: 10 }));
  expect(document.activeElement).toBe(trigger);
  link.querySelector("img")!.remove();
  link.dataset.slug = "other";
  await show();
  expect(dialog.querySelector("img")?.hidden).toBe(true);
  expect(dialog.querySelector<HTMLElement>(".decision-card--no")?.hidden).toBe(
    true,
  );
  dialog.querySelector<HTMLButtonElement>("button.dismiss")!.click();
  link.dataset.slug = "missing";
  await show();
  expect(dialog.querySelector<HTMLElement>(".peek-error")?.hidden).toBe(false);
  expect(fetch).toHaveBeenCalledTimes(2);
});

it("ignores an outstanding response after dismissal and focuses the toolbar if the card disappeared", async () => {
  const { dialog, show } = mount();
  const request = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", () => request.promise);
  const pending = show();
  dialog.close();
  request.resolve(Response.json({}));
  await pending;
  expect(dialog.querySelector<HTMLElement>(".peek-error")!.hidden).toBe(true);
  expect(document.activeElement).toBe(document.querySelector(".toolbar"));
});
