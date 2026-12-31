(() => {
  const content = document.querySelector('.post-content');
  for (const img of content.querySelectorAll('img[data-original]')) {
    const fallback = () => { img.src = img.dataset.original; };
    if (img.complete && !img.naturalWidth) fallback();
    else img.addEventListener('error', fallback, { once: true });
  }

  const images = [...content.querySelectorAll('img')].filter(img => !img.closest('a, button'));
  if (!images.length) return;

  const viewer = document.querySelector('.image-viewer');
  const original = viewer.querySelector('a');
  const caption = viewer.querySelector('[role="status"]');
  const prev = viewer.querySelector('.image-prev');
  const next = viewer.querySelector('.image-next');
  let index = 0;

  function show(i) {
    index = (i + images.length) % images.length;
    const img = images[index];
    original.href = img.dataset.original || img.src;
    caption.textContent = images.length > 1
      ? `${index + 1} / ${images.length}　${img.alt}` : img.alt;

    // 先显示已有预览，原图加载完成后再替换，切换时不会停留在上一张。
    const photo = new Image();
    photo.alt = img.alt;
    photo.src = img.src;
    viewer.querySelector('img').replaceWith(photo);
    if (original.href !== img.src) {
      const full = new Image();
      full.alt = img.alt;
      full.onload = () => photo.replaceWith(full);
      full.src = original.href;
    }
  }

  images.forEach((img, i) => {
    const link = document.createElement('a');
    link.className = 'image-link';
    if (!img.complete) {
      link.classList.add('loading');
      const ready = () => link.classList.remove('loading');
      img.addEventListener('load', ready, { once: true });
      img.addEventListener('error', ready, { once: true });
    }
    link.href = img.dataset.original || img.src;
    link.setAttribute('aria-label', `查看大图 ${img.alt}`);
    img.replaceWith(link);
    link.append(img);
    if (!viewer.showModal) return;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i);
      viewer.showModal();
    });
  });

  prev.hidden = next.hidden = images.length === 1;
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  viewer.querySelector('.image-close').onclick = () => viewer.close();
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target.matches('img')) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
})();
