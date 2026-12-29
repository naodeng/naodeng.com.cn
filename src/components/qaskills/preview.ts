type Preview = {
  input: string;
  output: string;
  recommended: string[];
  avoidLabel: string;
  avoid: string[];
};

function listItem(text: string) {
  const li = document.createElement("li");
  li.textContent = text;
  return li;
}

export function setupPreview(dialog: HTMLDialogElement, savedLabel: string) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    dialog.querySelector<T>(selector)!;
  const keep = find<HTMLButtonElement>(".keep");
  const loading = find(".peek-loading");
  const error = find(".peek-error");
  const details = find(".peek-details");
  let trigger: HTMLButtonElement | undefined;

  // 只保留本语言的预览数据。加载失败后，下一次打开仍可重试。
  let previews: Promise<Record<string, Preview>> | undefined;
  function loadPreviews(url: string) {
    return (previews ??= fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .catch((error) => {
        previews = undefined;
        throw error;
      }));
  }

  find(".dismiss").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    )
      dialog.close();
  };
  dialog.onclose = () => {
    // 取消最后一项收藏后，原卡片可能已不在本页。
    const target = trigger?.offsetWidth
      ? trigger
      : document.querySelector<HTMLElement>(".qaskills-page .toolbar");
    target?.focus({ preventScroll: true });
    trigger = undefined;
  };

  return async (
    button: HTMLButtonElement,
    link: HTMLAnchorElement,
    star: HTMLButtonElement,
  ) => {
    trigger = button;
    const avatar = link.querySelector("img");
    const image = find<HTMLImageElement>("img");
    image.hidden = !avatar;
    if (avatar) image.src = avatar.src;
    find("#peek-title").textContent = link.dataset.title!;
    find(".identity small").textContent =
      link.querySelector("small")!.textContent;
    find(".peek-intro").textContent = link.querySelector("p")!.textContent;
    find(".peek-actions a").setAttribute("href", link.getAttribute("href")!);
    const syncSaved = () => {
      keep.ariaPressed = star.ariaPressed;
      keep.ariaLabel = star.ariaLabel;
      find(".keep span").textContent =
        star.ariaPressed === "true"
          ? savedLabel
          : dialog.closest<HTMLElement>("[data-save]")!.dataset.save!;
    };
    syncSaved();
    keep.onclick = () => {
      star.click();
      syncSaved();
    };
    loading.hidden = false;
    details.hidden = error.hidden = true;
    dialog.showModal();
    find(".peek-main").scrollTop = 0;
    const data = await loadPreviews(dialog.dataset.src!).catch(() => null);
    if (trigger !== button || !dialog.open) return;
    loading.hidden = true;
    const detail = data?.[link.dataset.slug!];
    if (!detail) {
      error.hidden = false;
      return;
    }
    find(".peek-input").textContent = detail.input;
    find(".peek-output").textContent = detail.output;
    find(".decision-card--yes ul").replaceChildren(
      ...detail.recommended.map(listItem),
    );
    find(".decision-card--no b").textContent = detail.avoidLabel;
    find(".decision-card--no ul").replaceChildren(
      ...detail.avoid.map(listItem),
    );
    find(".decision-card--no").hidden = !detail.avoid.length;
    details.hidden = false;
  };
}
