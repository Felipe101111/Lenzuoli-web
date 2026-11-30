document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((gallery) => {
  const slides = Array.from(gallery.querySelectorAll<HTMLElement>('[data-slide]'));
  const thumbs = Array.from(gallery.querySelectorAll<HTMLButtonElement>('[data-thumb]'));

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const active = Number(thumb.dataset.thumb);
      slides.forEach((slide, i) => {
        slide.hidden = i !== active;
      });
      thumbs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === active)));
    });
  });
});
