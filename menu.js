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
  const desktop = matchMedia('(min-width: 1101px)');
  let scheduled = false;
  let active;
  const clamp = value => Math.max(0, Math.min(1, value));

  // Land at the center of each label when its section meets the sticky header.
  // Cross the gap between labels at the same point the active link changes.
  function updateProgress(anchors, index, lead, range, ratio) {
    if (!desktop.matches) {
      progress.style.left = '';
      progress.style.width = '';
      progress.style.transform = 'scaleX(' + ratio + ')';
      return;
    }
    const labels = links.map(link => link.getBoundingClientRect());
    const left = labels[0].left;
    const right = labels.at(-1).right;
    let x = left;
    if (index >= 0) {
      const active = labels[index];
      const center = active.left + active.width / 2;
      const start = anchors[index];
      if (scrollY < start) {
        const before = index ? (labels[index - 1].right + active.left) / 2 : left;
        x = before + (center - before) * clamp(1 - (start - scrollY) / lead);
      } else {
        const next = labels[index + 1];
        const after = next ? (active.right + next.left) / 2 : right;
        const end = next ? anchors[index + 1] - lead : range;
        x = center + (after - center) * clamp((scrollY - start) / Math.max(1, end - start));
      }
    }
    progress.style.left = left + 'px';
    progress.style.width = (right - left) + 'px';
    progress.style.transform = 'scaleX(' + (ratio === 1 ? 1 : (x - left) / (right - left)) + ')';
  }

  function update() {
    scheduled = false;
    const height = document.documentElement.clientHeight;
    const top = header.offsetHeight;
    const range = document.documentElement.scrollHeight - height;
    const ratio = range > 0 ? clamp(scrollY / range) : 0;
    const anchors = sections.map(section => section.getBoundingClientRect().top + scrollY - top);
    const lead = Math.max(1, (height - top) * .28);
    let index = anchors.findLastIndex(y => y <= scrollY + lead);
    if (ratio === 1) index = sections.length - 1;
    const positions = motion.matches ? strips.map(strip => strip.getBoundingClientRect()) : [];
    updateProgress(anchors, index, lead, range, ratio);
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
  const resize = new ResizeObserver(schedule);
  resize.observe(document.body);
  resize.observe(header.querySelector('nav'));
  document.fonts.ready.then(schedule);
  update();
})();
