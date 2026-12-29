import type { APIRoute } from "astro";
import { getQASkills } from "@/utils/qaskills";
import { getQASkillCardSummary } from "@/data/qaSkillLibrary";
import { QA_SKILL_TASK_PATHS } from "@/data/qaSkillTaskPaths";
import {
  buildGenericQASkillDetailData,
  getQASkillDetailData,
} from "@/data/qaSkillDetail";

export const getStaticPaths = () =>
  ["zh-cn", "en"].map((lang) => ({ params: { lang } }));

// 与详情页使用同一份输入、输出与使用建议。目录首次打开预览时才加载。
export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as "zh-cn" | "en";
  const skills = await getQASkills(lang);
  const previews = skills.map((skill) => {
    const summary = getQASkillCardSummary(skill, lang);
    const detail =
      getQASkillDetailData(skill.slug) ??
      buildGenericQASkillDetailData({ skill, lang, summary, relatedSlugs: [] });
    const path = QA_SKILL_TASK_PATHS.find((p) => p.skillSlug === skill.slug);
    return [
      skill.slug,
      {
        input:
          detail.input.minimum[lang].join(lang === "zh-cn" ? "、" : " · ") ||
          summary.input,
        output: path?.output[lang] ?? summary.output,
        recommended: detail.whenToUse[lang],
        avoid: detail.whenNotToUse[lang],
        avoidLabel: detail.notRecommendedLabel[lang],
      },
    ];
  });
  return Response.json(Object.fromEntries(previews));
};
