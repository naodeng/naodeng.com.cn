export type QASkillCategory = "type" | "workflow" | "plus";

export type QASkillFilterInput = {
  slug: string;
  title: string;
  chineseName: string;
  category: QASkillCategory;
  intro: string;
  hasEvals: boolean;
};

export type QASkillFilterOptions = {
  query: string;
  category: "all" | QASkillCategory;
  evalsOnly: boolean;
};

export function filterQASkills<T extends QASkillFilterInput>(
  skills: T[],
  options: QASkillFilterOptions,
): T[] {
  const rank = skillRanker(options.query);
  return skills.filter((skill) => {
    if (options.category !== "all" && skill.category !== options.category)
      return false;
    if (options.evalsOnly && !skill.hasEvals) return false;
    return (
      rank(
        indexSkill(
          [skill.slug, skill.title, skill.chineseName],
          [],
          skill.intro,
        ),
      ) >= 0
    );
  });
}

/** 查询非空、选择了分类或勾选了 eval 筛选任一成立即视为搜索态。 */
export function isQASkillSearchActive(state: QASkillFilterOptions): boolean {
  return (
    state.query.trim().length > 0 || state.category !== "all" || state.evalsOnly
  );
}

/**
 * 只有当数据中同时存在"含评测用例"与"不含"两种 skill 时，
 * eval 筛选才有区分度，才值得渲染筛选 chip。
 */
export function shouldShowEvalsFilter(
  skills: ReadonlyArray<{ hasEvals: boolean }>,
): boolean {
  if (skills.length === 0) return false;
  return skills.some((s) => s.hasEvals) && skills.some((s) => !s.hasEvals);
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s_-]+/g, "");
}

// 页面加载时建立索引。输入时只转换一次查询词，不重复扫描 DOM。
export function indexSkill(names: string[], aliases: string[], intro: string) {
  return {
    names: names.map(normalize),
    aliases: aliases.map(normalize),
    intro: normalize(intro),
  };
}

export function skillRanker(query: string) {
  const key = normalize(query);
  // 允许工具名和中文任务连写，例如 k6压测、接口测试Postman。
  const words = query
    .trim()
    .split(
      /\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu,
    )
    .map(normalize);
  return ({ names, aliases, intro }: ReturnType<typeof indexSkill>) => {
    if (!key) return 0;
    if (names.includes(key)) return 5;
    if (aliases.includes(key)) return 4;
    if (names.some((name) => name.includes(key))) return 3;
    if (aliases.some((alias) => alias.includes(key))) return 2;
    const fields = [...names, ...aliases, intro];
    return words.every((word) => fields.some((field) => field.includes(word)))
      ? 1
      : -1;
  };
}

export const SKILL_PAGE_SIZES = [12, 24, 48];

// start 和 end 采用 slice 的左闭右开区间。删除收藏后也要回到有效页。
export function skillPage(total: number, requested: number, size: number) {
  const limit = SKILL_PAGE_SIZES.includes(size) ? size : SKILL_PAGE_SIZES[0];
  const pages = Math.max(1, Math.ceil(total / limit));
  const page = Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(pages, requested))
    : 1;
  const start = (page - 1) * limit;
  const numbers: number[] = [];
  for (let n = 1; n <= pages; n++) {
    if (
      pages <= 5 ||
      n === 1 ||
      n === pages ||
      Math.abs(n - page) <= 1 ||
      (page <= 2 && n === 3) ||
      (page >= pages - 1 && n === pages - 2)
    ) {
      numbers.push(n);
    }
  }
  return {
    page,
    pages,
    limit,
    start,
    end: Math.min(total, start + limit),
    numbers,
  };
}
