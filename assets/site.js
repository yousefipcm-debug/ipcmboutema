(() => {
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- mobile menu ----
  const menu = $('menu'), toggle = $('navToggle');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.style.overflow = open ? 'hidden' : '';
    // staggered entrance: 60ms per item, capped at 400ms total
    menu.querySelectorAll('nav a, .menu-foot > *').forEach((el, i) => {
      el.style.transitionDelay = open ? Math.min(i * 60, 400) + 'ms' : '0ms';
    });
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

  // ---- project galleries ----
  const G = {
    safex: { title: 'Palais des Expositions SAFEX · BLOCOTELHA et IPCM BOUTEMA', imgs: [
      ['images/safex-aerien.jpg', "Vue aérienne : les voûtes du nouveau Palais des Expositions, Pins Maritimes, Alger."],
      ['images/safex-facade.jpg', "La façade principale en service : le premier pavillon accueille déjà les salons."],
      ['images/safex-toiture-skinzip.jpg', "La couverture SKINZIP® en place : longues plaques courbes à joint debout, sans jonction, avec lanterneaux d'éclairage."],
      ['images/safex-charpente.jpg', "Sous la toiture : charpente en treillis et bacs en sous face, travaux en nacelle pour les finitions."],
      ['images/safex-hall.jpg', "Le grand hall d'exposition : un volume libre, sans poteaux intermédiaires."]]},
    rouiba: { title: 'Piscine Olympique, Rouiba · BLOCOTELHA et IPCM BOUTEMA', imgs: [
      ['images/rouiba-charpente.jpg', "Poutres PRS de 65,5 m de portée en cours de montage."],
      ['images/rouiba-toiture-bt114.jpg', "Couverture double peau isolée en BT 114 et BT 38."],
      ['images/rouiba-batiment.jpg', "Le bâtiment terminé."],
      ['images/rouiba-detail.jpg', "Détail de la structure et de la couverture."]]},
    blida: { title: 'Blida Mall, Béni Mered · IPCM BOUTEMA', imgs: [
      ['images/blida-mall.jpg', "Le centre commercial et de loisirs Blida Mall, à Béni Mered (Khazrouna)."],
      ['images/blida-charpente.jpg', "Montage de la charpente : poteaux, poutres de plancher et bacs collaborants, sur un chantier de 1 500 tonnes."],
      ['images/blida-salle-jeux-bt114.jpg', "Salle de jeux : toiture courbe autoportante en BT 114, 24 m et 27 m de portée, sans poteaux intermédiaires."],
      ['images/blida-niveau-commercial.jpg', "Le niveau commercial : poteaux et poutres métalliques apparents, prêts pour l'aménagement des boutiques."]]},
    kharrouba: { title: 'Unité de production, Kharrouba · IPCM BOUTEMA', imgs: [
      ['images/kharrouba-structure.jpg', "L'ossature complète en place : portiques de 36 m de portée, contreventements et remplissage en briques."],
      ['images/kharrouba-bardage.jpg', "Pose du bardage : panneaux sandwich en façade, charpente visible en pignon."],
      ['images/kharrouba-mezzanine.jpg', "La mezzanine : dalle collaborante sur poutres métalliques, couvrant près de la moitié de la surface."],
      ['images/kharrouba-etage.jpg', "Vue panoramique de l'étage : grand plateau libre sous la toiture en panneaux sandwich."]]}
  };
  const lb = $('lightbox'), img = $('lbImg');
  let cur = null, idx = 0;
  const show = i => {
    idx = (i + cur.imgs.length) % cur.imgs.length;
    const [src, cap] = cur.imgs[idx];
    img.src = src; img.alt = cap;
    $('lbText').textContent = cap;
    $('lbCount').textContent = (idx + 1) + ' / ' + cur.imgs.length;
  };
  document.querySelectorAll('[data-gallery]').forEach(b => b.addEventListener('click', () => {
    cur = G[b.dataset.gallery];
    $('lbTitle').textContent = cur.title;
    show(+(b.dataset.start || 0));
    lb.showModal();
  }));
  $('lbPrev').addEventListener('click', () => show(idx - 1));
  $('lbNext').addEventListener('click', () => show(idx + 1));
  $('lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  // ---- quote form ----
  const form = $('quote'), status = $('formStatus');
  const setErr = (input, bad) => {
    input.closest('.field').classList.toggle('invalid', bad);
    input.setAttribute('aria-invalid', String(bad));
  };
  const phoneOk = v => {
    if (!v.trim()) return true;
    const d = v.replace(/[^\d+]/g, '').replace(/^\+213/, '0').replace(/^00213/, '0');
    return /^0\d{8,9}$/.test(d);
  };
  form.name.addEventListener('input', () => setErr(form.name, false));
  form.phone.addEventListener('input', () => { if (phoneOk(form.phone.value)) setErr(form.phone, false); });
  form.phone.addEventListener('blur', () => setErr(form.phone, !phoneOk(form.phone.value)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nameBad = !form.name.value.trim(), phoneBad = !phoneOk(form.phone.value);
    setErr(form.name, nameBad); setErr(form.phone, phoneBad);
    if (nameBad || phoneBad) {
      status.className = 'form-status caption-2 error';
      status.textContent = 'Corrigez les champs signalés pour continuer.';
      (nameBad ? form.name : form.phone).focus();
      return;
    }
    const type = form.querySelector('input[name="type"]:checked').value;
    const v = n => form[n].value.trim();
    const body = [
      'Type de projet : ' + type,
      'Nom / Société : ' + v('name'),
      v('phone') && 'Téléphone : ' + v('phone'),
      v('wilaya') && 'Wilaya : ' + v('wilaya'),
      v('size') && 'Surface ou tonnage : ' + v('size'),
      v('msg') && '\n' + v('msg')
    ].filter(Boolean).join('\n');
    location.href = 'mailto:direction.ipcmboutema@gmail.com?subject=' +
      encodeURIComponent("Demande d'étude : " + type) + '&body=' + encodeURIComponent(body);
    status.className = 'form-status caption-2 ok';
    status.textContent = "Votre messagerie s'ouvre avec la demande prête à envoyer.";
  });

  const y = $('year'); if (y) y.textContent = new Date().getFullYear();

  if (!('IntersectionObserver' in window)) return;

  // ---- current section in nav ----
  const links = [...document.querySelectorAll('.nav-links a, .menu nav a')];
  const navIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['accueil', 'entreprise', 'projets', 'couvertures', 'services', 'faq', 'contact'].forEach(id => $(id) && navIO.observe($(id)));

  // ---- scroll reveal, once ----
  const rv = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => rv.observe(el));

  // ---- mobile action bar: after the hero CTA, hidden at the contact form ----
  const bar = $('bar');
  let pastHero = false, atContact = false;
  const syncBar = () => bar.classList.toggle('show', pastHero && !atContact);
  new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting && en.boundingClientRect.top < 0; syncBar(); })
    .observe(document.querySelector('.hero-actions'));
  new IntersectionObserver(([en]) => { atContact = en.isIntersecting; syncBar(); }, { rootMargin: '0px 0px -30% 0px' })
    .observe($('contact'));

  // ---- tagline: words light up one at a time (B11) ----
  const tag = $('tagline');
  if (tag && !reduce) {
    const wrapWords = (node, accent) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span');
            s.className = 'w' + (accent ? ' accent' : '');
            s.textContent = part;
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          wrapWords(n, accent || n.hasAttribute('data-accent'));
        }
      });
    };
    wrapWords(tag, false);
    const wIO = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('on'); wIO.unobserve(en.target); }
    }), { rootMargin: '0px 0px -38% 0px' });
    tag.querySelectorAll('.w').forEach(w => wIO.observe(w));
  }
})();
