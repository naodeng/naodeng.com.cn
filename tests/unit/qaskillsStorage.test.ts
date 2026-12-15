import { afterEach, expect, it, vi } from "vitest";
import { persist, readSet } from "@/components/qaskills/storage";

afterEach(() => vi.unstubAllGlobals());

it("shares saved slugs and limits directory reads to available skills", () => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: values.get.bind(values), setItem: values.set.bind(values) });
  expect(readSet("qa.saved").size).toBe(0);
  persist("qa.saved", new Set(["one", "two"]));
  expect([...readSet("qa.saved")]).toEqual(["one", "two"]);
  expect([...readSet("qa.saved", new Set(["one"]))]).toEqual(["one"]);
  values.set("qa.saved", '[false, "two", "two"]');
  expect([...readSet("qa.saved")]).toEqual(["two"]);
  for (const invalid of ["{}", "broken"]) {
    values.set("qa.saved", invalid);
    expect(readSet("qa.saved").size).toBe(0);
  }
});

it("keeps the directory usable when browser storage is blocked", () => {
  vi.stubGlobal("localStorage", undefined);
  expect(readSet("qa.saved").size).toBe(0);
  expect(() => persist("qa.saved", new Set(["one"]))).not.toThrow();
});
