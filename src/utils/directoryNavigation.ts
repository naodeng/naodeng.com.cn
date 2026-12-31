// 仅更新目录管理的参数，保留外部链接中的来源、重复参数和锚点。
export function syncDirectoryUrl(state: Record<string, string>, replace: boolean, hash = location.hash, pathname?: string) {
  const url = new URL(location.href);
  url.hash = hash;
  if (pathname) url.pathname = pathname;
  for (const [key, value] of Object.entries(state)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) {
    if (replace) history.replaceState(history.state, "", url);
    else history.pushState(history.state, "", url);
  }
  document.querySelectorAll<HTMLAnchorElement>("[data-locale-option]").forEach(link => {
    if (pathname) link.pathname = pathname.replace(/^\/[^/]+/, "/" + link.dataset.lang);
    link.search = url.search;
    link.hash = hash;
  });
}

export function focusDirectoryResults(toolbar: HTMLElement) {
  toolbar.focus({ preventScroll: true });
  toolbar.scrollIntoView({ block: "start", behavior: "instant" });
}
