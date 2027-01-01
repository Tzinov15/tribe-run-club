(() => {
  const prefix = 'tribe-complete:';
  for (const grid of document.querySelectorAll('.months')) {
    const section = grid.closest('section');
    const heading = section.querySelector('h2');
    const name = heading.textContent.replace(/:$/, '');
    const total = document.createElement('output');
    total.className = 'completion';
    total.setAttribute('aria-label', name + ' completed');
    if (heading.parentElement.matches('.dates-heading')) {
      const group = document.createElement('div');
      heading.replaceWith(group);
      group.append(heading);
    }
    heading.parentElement.append(total);

    const boxes = [];
    const update = () => {
      total.value = boxes.filter(box => box.checked).length + ' / ' + boxes.length;
    };
    for (const link of grid.querySelectorAll('a[download]')) {
      const date = link.querySelector('time');
      const key = prefix + section.id + ':' + date.dateTime;
      const title = name + ' ' + date.textContent;
      const row = document.createElement('div');
      row.className = 'event';
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.setAttribute('aria-label', title);
      box.autocomplete = 'off';
      boxes.push(box);
      try { box.checked = localStorage.getItem(key) === '1'; } catch {}
      box.addEventListener('change', () => {
        update();
        try {
          if (box.checked) localStorage.setItem(key, '1');
          else localStorage.removeItem(key);
        } catch {}
      });

      link.setAttribute('aria-label', 'Add to calendar: ' + title);
      link.replaceWith(row);
      label.append(box, date);
      row.append(label, link);
    }
    update();
  }
})();
