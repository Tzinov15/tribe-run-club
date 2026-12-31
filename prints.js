(() => {
  const viewer = document.querySelector('#viewer');
  const control = document.querySelector('header .art-switch');
  const viewerControl = control.cloneNode(true);
  if (viewer.showModal) viewer.append(viewerControl);
  const buttons = [control, viewerControl];
  const root = document.documentElement;

  function setPhotos(on) {
    root.classList.toggle('photos', on);
    for (const button of buttons) button.setAttribute('aria-checked', String(on));
  }
  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const on = !root.classList.contains('photos');
      setPhotos(on);
      try { localStorage.setItem('tribe-photos', String(on)); } catch {}
    });
  }
  try { setPhotos(localStorage.getItem('tribe-photos') === 'true'); } catch {}

  for (const layer of document.querySelectorAll('main .photo-layer')) {
    const photo = layer.matches('img') ? layer : layer.querySelector('img');
    const reveal = () => layer.classList.add('ready');
    if (photo.complete && photo.naturalWidth) reveal();
    else photo.addEventListener('load', reveal, {once: true});
  }

  if (!viewer.showModal) return;

  const prints = [...document.querySelectorAll('.prints a')];
  const stage = viewer.querySelector('.stage');
  const image = stage.querySelector('img');
  const photo = stage.querySelector('.photo-layer');
  photo.addEventListener('error', () => photo.classList.remove('ready'));
  const count = viewer.querySelector('output');
  let current = 0;
  function show(index) {
    current = (index + prints.length) % prints.length;
    const link = prints[current];
    const print = link.querySelector('img');
    stage.style.setProperty('--width', print.getAttribute('width') + 'px');
    stage.style.setProperty('--ratio', print.getAttribute('width') / print.getAttribute('height'));
    image.alt = print.alt;
    const original = link.href.replace('/prints/', '/photos/');
    if (photo.src !== original) {
      // Keep the matching preview visible while the larger file loads.
      photo.style.background = 'center / cover url("' + link.querySelector('.photo-layer').src + '")';
      photo.classList.add('ready');
      photo.src = original;
    }
    image.src = link.href;
    count.value = (current + 1) + ' / ' + prints.length;
  }

  prints.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
  viewer.querySelector('.dismiss').onclick = () => viewer.close();
  viewer.querySelector('.previous').onclick = () => show(current - 1);
  viewer.querySelector('.next').onclick = () => show(current + 1);
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, 1.5 * Math.abs(dy))) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
})();
