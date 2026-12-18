import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../../src/components/SearchModal.astro", import.meta.url), "utf8");
const script = source.split("<script is:inline>")[1].split("</script>")[0];

describe("homepage slash shortcut", () => {
  it.each([
    ["page", "<main data-home-hero></main>", {}, true],
    ["stage filter", "<input type=radio data-home-hero>", {}, true],
    ["other page", "<main></main>", {}, false],
    ["dialog", "<dialog data-home-hero open></dialog>", {}, false],
    ["text field", "<input data-home-hero>", {}, false],
    ["textarea", "<textarea data-home-hero></textarea>", {}, false],
    ["select", "<select data-home-hero></select>", {}, false],
    ["editable", "<div data-home-hero></div>", {}, false],
    ["other key", "<main data-home-hero></main>", { key: "a" }, false],
    ["cmd", "<main data-home-hero></main>", { metaKey: true }, false],
    ["ctrl", "<main data-home-hero></main>", { ctrlKey: true }, false],
    ["alt", "<main data-home-hero></main>", { altKey: true }, false],
  ] as const)("handles %s", (name, markup, options, shouldOpen) => {
    const { window } = new JSDOM(`${markup}
      <dialog id="search-dialog">
        <input id="search-input"><div id="search-results"></div>
        <div id="search-empty"></div><div id="search-status"></div>
        <span id="search-status-text"></span><button id="search-retry"></button>
      </dialog>`, { runScripts: "outside-only" });
    const { document } = window;
    const target = document.body.firstElementChild!;
    if (name === "editable") Object.defineProperty(target, "isContentEditable", { value: true });
    const dialog = document.querySelector<HTMLDialogElement>("#search-dialog")!;
    dialog.showModal = () => { dialog.open = true; };
    window.eval(script);
    const event = new window.KeyboardEvent("keydown", {
      key: "/", bubbles: true, cancelable: true, ...options,
    });
    target.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(shouldOpen);
    expect(dialog.open).toBe(shouldOpen);
    window.close();
  });
});
