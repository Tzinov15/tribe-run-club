(() => {
  const toggle = document.querySelector('.menu-button');
  const menu = document.getElementById('sections');
  const close = () => toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) close();
  });
  document.addEventListener('focusin', event => {
    if (!toggle.contains(event.target) && !menu.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
  matchMedia('(max-width: 1100px)').addEventListener('change', close);
})();

(() => {
  const header = document.querySelector('header');
  const progress = header.querySelector('.reading-progress');
  const links = [...header.querySelectorAll('nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const strips = [...document.querySelectorAll('.prints')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let scheduled = false;
  let active;
  const clamp = value => Math.max(0, Math.min(1, value));

  function update() {
    scheduled = false;
    const height = document.documentElement.clientHeight;
    const top = header.offsetHeight;
    const range = document.documentElement.scrollHeight - height;
    const ratio = range > 0 ? clamp(scrollY / range) : 0;
    let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= top + (height - top) * .28);
    if (ratio === 1) index = sections.length - 1;
    const positions = motion.matches ? strips.map(strip => strip.getBoundingClientRect()) : [];
    progress.style.transform = 'scaleX(' + ratio + ')';
    if (index !== active) {
      links[active]?.removeAttribute('aria-current');
      links[index]?.setAttribute('aria-current', 'location');
      active = index;
    }
    positions.forEach((rect, i) => {
      if (rect.bottom < top - 80 || rect.top > height + 80) return;
      const fraction = clamp((height - rect.top) / (height - top + rect.height));
      const offset = (fraction * 2 - 1) * Math.min(26, rect.height * .032);
      strips[i].style.setProperty('--drift', offset.toFixed(2) + 'px');
    });
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  motion.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
})();
