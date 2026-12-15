// 目录与详情共用收藏和浏览记录。禁用浏览器存储时仍可在本页使用。
export function readSet(key: string, available?: Set<string>) {
  try {
    const values: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return new Set<string>(
      Array.isArray(values)
        ? values.filter(
            (slug) =>
              typeof slug === "string" && (!available || available.has(slug)),
          )
        : [],
    );
  } catch {
    return new Set<string>();
  }
}
export function persist(key: string, values: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...values]));
  } catch {
    // 隐私模式可能不允许写入。
  }
}
