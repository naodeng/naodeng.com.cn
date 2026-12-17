import { afterEach, expect, it, vi } from "vitest";
import { focusDirectoryResults, syncDirectoryUrl } from "@/utils/directoryNavigation";

afterEach(() => vi.unstubAllGlobals());

it("keeps language links, unrelated parameters and browser history in sync", () => {
  const url = new URL("https://example.org/en/prompts/?utm=a&utm=b&page=2#guide");
  const anchor = new URL("https://example.org/zh-cn/prompts/");
  const history = { state: { id: 5 }, pushState: vi.fn(), replaceState: vi.fn() };
  vi.stubGlobal("location", url);
  vi.stubGlobal("history", history);
  vi.stubGlobal("document", { querySelectorAll: () => [anchor] });
  syncDirectoryUrl({ page: "2" }, false);
  expect(history.pushState).not.toHaveBeenCalled();
  expect(anchor.search).toBe(url.search);
  syncDirectoryUrl({ page: "", q: "接口" }, true);
  expect(history.replaceState).toHaveBeenCalledWith(history.state, "", expect.any(URL));
  expect(anchor.searchParams.getAll("utm")).toEqual(["a", "b"]);
  expect(anchor.searchParams.has("page")).toBe(false);
  expect(anchor.searchParams.get("q")).toBe("接口");
  expect(anchor.hash).toBe("#guide");
  syncDirectoryUrl({ page: "3" }, false, "");
  expect(history.pushState).toHaveBeenCalledOnce();
  expect(anchor.hash).toBe("");
});

it("focuses the results toolbar without a second scroll", () => {
  const toolbar = { focus: vi.fn(), scrollIntoView: vi.fn() };
  focusDirectoryResults(toolbar as unknown as HTMLElement);
  expect(toolbar.focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(toolbar.scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
});
