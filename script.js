(() => {
  const page = document.documentElement;
  const barre = document.querySelector('.onglets');
  const onglets = [...barre.querySelectorAll('a')];
  const dossiers = onglets.map(a => document.querySelector(a.hash));

  barre.setAttribute('role', 'tablist');
  onglets.forEach((a, i) => {
    a.id = 'onglet-' + dossiers[i].id;
    a.setAttribute('role', 'tab');
    a.setAttribute('aria-controls', dossiers[i].id);
    dossiers[i].setAttribute('role', 'tabpanel');
    dossiers[i].setAttribute('aria-labelledby', a.id);
  });

  function ouvrir(i, focus) {
    onglets.forEach((a, j) => {
      a.setAttribute('aria-selected', String(i === j));
      a.tabIndex = i === j ? 0 : -1;
      dossiers[j].hidden = i !== j;
    });
    const a = onglets[i];
    barre.scrollTo({ left: a.offsetLeft - barre.offsetLeft - (barre.clientWidth - a.offsetWidth) / 2 });
    if (focus) a.focus({ preventScroll: true });
  }

  const depuisAdresse = () => Math.max(0, dossiers.findIndex(d => '#' + d.id === location.hash));

  onglets.forEach((a, i) => {
    a.addEventListener('click', e => {
      e.preventDefault();
      history.replaceState(null, '', a.hash);
      ouvrir(i);
    });
    a.addEventListener('keydown', e => {
      const n = onglets.length;
      const cible = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (e.key === ' ') { e.preventDefault(); a.click(); return; }
      if (cible === undefined) return;
      e.preventDefault();
      history.replaceState(null, '', onglets[cible].hash);
      ouvrir(cible, true);
    });
  });
  dossiers.forEach(d => d.querySelectorAll('a[href^="#"]').forEach(l => l.addEventListener('click', e => {
    const i = dossiers.findIndex(x => '#' + x.id === l.hash);
    if (i < 0) return;
    e.preventDefault();
    history.replaceState(null, '', l.hash);
    ouvrir(i, true);
    barre.scrollIntoView();
  })));
  addEventListener('hashchange', () => {
    page.classList.remove('ferme');
    ouvrir(depuisAdresse());
  });
  ouvrir(depuisAdresse());

  document.querySelector('.chemise').addEventListener('click', () => {
    if (!page.classList.contains('ferme')) return;
    page.classList.replace('ferme', 'ouvre-toi');
    history.replaceState(null, '', onglets[0].hash);
    scrollTo(0, 0);
    ouvrir(0, true);
    const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
    setTimeout(() => page.classList.remove('ouvre-toi'), calme ? 0 : 900);
  });

  const loupe = document.querySelector('.loupe');
  document.querySelectorAll('.photo a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const img = a.querySelector('img');
    const grande = loupe.querySelector('img');
    grande.src = a.href;
    grande.alt = img.alt;
    grande.className = img.naturalWidth > img.naturalHeight ? 'paysage' : '';
    loupe.querySelector('p').textContent = a.closest('figure').querySelector('figcaption')?.textContent || img.alt;
    loupe.showModal();
    loupe.scrollTop = 0;
  }));
  loupe.addEventListener('click', e => { if (e.target === loupe) loupe.close(); });
})();
