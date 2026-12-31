(() => {
  const control = document.querySelector('header .art-switch');
  const buttons = [control];
  for (const frame of document.querySelectorAll('.hero, .art-frame')) {
    const button = control.cloneNode(true);
    frame.append(button);
    buttons.push(button);
  }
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

})();
