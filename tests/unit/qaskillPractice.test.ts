import { expect, it } from "vitest";
import { buildGenericQASkillDetailData } from "@/data/qaSkillDetail";
import { extractCanonicalSections } from "@/utils/qaskillsSections";

for (const lang of ["zh-cn", "en"] as const) {
  function detail(slug: string) {
    return buildGenericQASkillDetailData({
      skill: {
        slug, title: slug, description: "", category: "type", hasEvals: true,
        sections: extractCanonicalSections(""),
      },
      lang,
      summary: { whenToUse: "scenario", input: "source input", output: "result" },
      relatedSlugs: [],
    });
  }

  it(`${lang} keeps the writing and review prompts on the same order`, () => {
    const writing = detail("test-case-writing");
    const review = detail("test-case-reviewer");
    expect(writing.input.minimum[lang]).not.toContain("source input");
    expect(review.example!.before[lang]).toContain(writing.example!.before[lang]);
    expect(review.example!.before[lang]).toContain("TC-01");
    expect(review.example!.after[lang].some(row => row.value.includes("80"))).toBe(true);
  });

  it(`${lang} leaves other skills on their original inputs without an invented example`, () => {
    const other = detail("api-testing");
    expect(other.input.minimum[lang]).toEqual(["source input"]);
    expect(other.example).toBeNull();
  });
}
