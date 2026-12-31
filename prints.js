(() => {
  const viewer = document.querySelector('#viewer');
  if (!viewer.showModal) return;

  const prints = [...document.querySelectorAll('.prints a')];
  const image = viewer.querySelector('img');
  const count = viewer.querySelector('output');
  let current = 0;
  function show(index) {
    current = (index + prints.length) % prints.length;
    const link = prints[current];
    image.alt = link.querySelector('img').alt;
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
  image.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  image.addEventListener('touchcancel', () => { start = null; });
  image.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, 1.5 * Math.abs(dy))) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
})();
