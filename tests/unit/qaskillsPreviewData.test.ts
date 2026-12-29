import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import type { APIContext } from "astro";
import { expect, it, vi } from "vitest";
import { GET, getStaticPaths } from "@/pages/[lang]/qaskills/preview.json";
import { getSkillDeliverables } from "@/data/qaSkillDeliverables";
import { getQASkillDetailData } from "@/data/qaSkillDetail";

const root = resolve(import.meta.dirname, "../..");

it("builds a localized preview for every public skill from the detail data", async () => {
  expect(
    getStaticPaths()
      .map(({ params }) => params.lang)
      .sort(),
  ).toEqual(["en", "zh-cn"]);
  const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
  try {
    for (const lang of ["en", "zh-cn"] as const) {
      const response = await GET({ params: { lang } } as APIContext);
      const previews = await response.json();
      const slugs = readdirSync(resolve(root, "src/content/qaskills", lang))
        .filter((file) => file !== "README.md" && file.endsWith(".md"))
        .map((file) => file.slice(0, -3));
      expect(Object.keys(previews).sort()).toEqual(slugs.sort());
      for (const slug of slugs) {
        const entry = previews[slug];
        expect(entry.input, slug).toMatch(/\S/);
        expect(entry.output, slug).toMatch(/\S/);
        const pair = getSkillDeliverables(slug, lang);
        expect(pair.input, slug).toMatch(/\S/);
        expect(pair.output, slug).toMatch(/\S/);
        expect([entry.input, entry.output, ...entry.recommended].join(" "), slug)
          .not.toMatch(/\*\*|`|当前任务范围|已覆盖最低清单|输出包含可验证|真实项目里处理|current task scope|minimum checklist|real project context|triggers include/i);
        expect(entry.recommended.length, slug).toBeGreaterThan(0);
        expect(new Set(entry.recommended).size, slug).toBe(entry.recommended.length);
        expect(entry.recommended[0], slug).not.toMatch(/BR-##|时使用。|^When you need /i);
        expect(Array.isArray(entry.avoid), slug).toBe(true);
      }
      const detail = getQASkillDetailData("requirements-analysis")!;
      expect(previews["requirements-analysis"].recommended).toEqual(
        detail.whenToUse[lang],
      );
      expect(previews["requirements-analysis"].avoid).toEqual(
        detail.whenNotToUse[lang],
      );
    }
  } finally {
    cwd.mockRestore();
  }
});


it("flags newly synced skills without bilingual deliverables", () => {
  expect(() => getSkillDeliverables("missing-skill", "en")).toThrow("missing-skill");
  expect(getSkillDeliverables("api-testing", "zh-cn").output).toContain("API 测试用例");
  expect(getSkillDeliverables("api-testing", "en").output).toContain("API test cases");
});
