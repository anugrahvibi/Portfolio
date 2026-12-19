(() => {
  const dialog = document.querySelector('#image-lightbox');
  const expandedImage = dialog?.querySelector('img');
  if (!dialog || !expandedImage) return;

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const trigger = event.target.closest('.highlight-screenshot-button');
    if (trigger) {
      const image = trigger.querySelector('img');
      if (!image) return;
      expandedImage.src = image.currentSrc || image.src;
      expandedImage.alt = image.alt;
      dialog.showModal();
      return;
    }

    if (event.target.closest('[data-lightbox-close]') || event.target === dialog) {
      dialog.close();
    }
  });
})();
