(() => {
  const preview = document.createElement("div");
  preview.className = "award-hover-preview";
  preview.setAttribute("aria-hidden", "true");
  const image = document.createElement("img");
  preview.append(image);
  document.body.append(preview);

  let activeTarget = null;
  let pointerX = 0;
  let pointerY = 0;

  function positionPreview() {
    const bounds = preview.getBoundingClientRect();
    const offset = 22;
    const x = pointerX > window.innerWidth / 2 ? pointerX - offset - bounds.width / 2 : pointerX + offset + bounds.width / 2;
    const y = Math.min(window.innerHeight - bounds.height / 2 - 12, Math.max(bounds.height / 2 + 12, pointerY + 12));
    preview.style.left = `${Math.min(window.innerWidth - bounds.width / 2 - 12, Math.max(bounds.width / 2 + 12, x))}px`;
    preview.style.top = `${y}px`;
    preview.style.setProperty("--preview-rotation", `${pointerX > window.innerWidth / 2 ? 3 : -3}deg`);
  }

  image.addEventListener("load", positionPreview);
  image.addEventListener("error", () => preview.classList.remove("is-visible"));
  window.addEventListener("scroll", () => { activeTarget = null; preview.classList.remove("is-visible"); }, true);
  window.addEventListener("resize", positionPreview);

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch" || document.querySelector(".credential-dialog[open]")) return;
    const target = event.target instanceof Element ? event.target.closest("[data-hover-preview]") : null;
    if (!target || target === activeTarget || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return;

    activeTarget = target;
    pointerX = event.clientX;
    pointerY = event.clientY;
    image.src = target.dataset.hoverPreview;
    image.alt = target.dataset.hoverPreviewAlt || "Project preview";
    preview.classList.toggle("is-wide", target.hasAttribute("data-hover-preview-wide"));
    preview.classList.toggle("is-document", target.hasAttribute("data-document"));
    positionPreview();
    preview.classList.add("is-visible");
  });

  document.addEventListener("pointermove", (event) => {
    if (!activeTarget) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    positionPreview();
  });

  document.addEventListener("pointerout", (event) => {
    if (!activeTarget || !(event.target instanceof Element)) return;
    const target = event.target.closest("[data-hover-preview]");
    if (target !== activeTarget || (event.relatedTarget instanceof Node && activeTarget.contains(event.relatedTarget))) return;
    activeTarget = null;
    preview.classList.remove("is-visible");
  });
})();

(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'credential-dialog';
  dialog.setAttribute('aria-label', '증빙 이미지');
  dialog.innerHTML = '<button type="button" class="credential-dialog-close" aria-label="닫기" autofocus><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><img class="credential-dialog-image" alt=""><p class="credential-dialog-error" hidden>이미지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  const error = dialog.querySelector('.credential-dialog-error');
  let previousOverflow = '';
  let opener;
  image.addEventListener('error', () => { image.hidden = true; image.style.display = 'none'; error.hidden = false; });
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target.closest('[data-document]') : null;
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = target;
    dialog.setAttribute('aria-label', `${target.dataset.documentTitle} 증빙`);
    image.alt = `${target.dataset.documentTitle} 증빙`;
    error.hidden = true;
    image.hidden = false;
    image.style.display = '';
    image.src = target.dataset.document;
    document.querySelector('.award-hover-preview')?.classList.remove('is-visible');
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { document.body.style.overflow = previousOverflow; opener?.focus({ preventScroll: true }); });
})();
