const tabs = [...document.querySelectorAll('.ecosystem-tabs [role="tab"]')];
function selectTab(tab) {
  tabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault(); selectTab(tabs[next]); tabs[next].focus();
  });
});
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
/* The product film plays in a dialog over the page. */
const filmDialog = document.getElementById('film');
const filmVideo = filmDialog.querySelector('video');
document.getElementById('film-open').addEventListener('click', () => { filmDialog.showModal(); filmVideo.play().catch(() => {}); });
filmDialog.querySelector('.film-close').addEventListener('click', () => filmDialog.close());
filmDialog.addEventListener('click', event => { if (event.target === filmDialog) filmDialog.close(); });
filmDialog.addEventListener('close', () => filmVideo.pause());

const accountViews = {'#account':'overview', '#learn':'overview', '#cart':'cart', '#sessions':'sessions', '#book':'sessions', '#vault':'vault', '#certificates':'certificates'};
const accountLink = document.querySelector('.account-link');
const pages = {marketplace:document.getElementById('marketplace'), overview: document.getElementById('overview-page'), technology: document.getElementById('tech-page')};
const tabLinks = [...document.querySelectorAll('header [data-tab]')];
const skillFields = [...document.querySelectorAll('#skillpacks a.field')];
const fieldTrack = document.getElementById('field-track');
const fieldPrev = document.getElementById('field-prev');
const fieldNext = document.getElementById('field-next');
function updateFieldControls() {
  fieldPrev.disabled = fieldTrack.scrollLeft <= 2;
  fieldNext.disabled = fieldTrack.scrollLeft + fieldTrack.clientWidth >= fieldTrack.scrollWidth - 2;
}
function scrollFields(direction) {
  const stride = skillFields[1].offsetLeft - skillFields[0].offsetLeft;
  const visible = Math.max(1, Math.floor(fieldTrack.clientWidth / stride));
  fieldTrack.scrollBy({left: direction * visible * stride, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
}
fieldPrev.addEventListener('click', () => scrollFields(-1));
fieldNext.addEventListener('click', () => scrollFields(1));
fieldTrack.addEventListener('scroll', updateFieldControls, {passive:true});
new ResizeObserver(updateFieldControls).observe(fieldTrack);
updateFieldControls();
// Use the layout edge so hover and reveal animations do not shift the return position.
function fieldViewportTop(field) {
  return field.offsetParent.getBoundingClientRect().top + field.offsetTop;
}
let currentPage = null;
function openPage(name) {
  const account = name === 'account';
  document.getElementById('company-page').hidden = account;
  document.getElementById('learn-page').hidden = !account;
  Object.entries(pages).forEach(([key, el]) => { el.hidden = key !== name; });
  tabLinks.forEach(a => a.dataset.tab === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.body.classList.toggle('on-account', account);
  if (account) accountLink.setAttribute('aria-current', 'page'); else accountLink.removeAttribute('aria-current');
  const changed = currentPage !== name;
  currentPage = name;
  return changed;
}
function syncPage() {
  const hash = location.hash;
  const studioRoute = hash.match(/^#book\/([a-z0-9-]+)$/);
  if (studioRoute || Object.hasOwn(accountViews, hash)) {
    openPage('account');
    const view = studioRoute ? 'sessions' : accountViews[hash];
    if (view) document.dispatchEvent(new CustomEvent('account:view', {detail:view}));
    if (studioRoute) document.dispatchEvent(new CustomEvent('studio:open', {detail: studioRoute[1]}));
    const booking = document.querySelector('.book');
    booking.hidden = !(studioRoute || hash === '#book');
    document.getElementById('book-open').hidden = !booking.hidden;
    if (!booking.hidden) booking.scrollIntoView({behavior: 'instant'});
    else window.scrollTo({top: 0, behavior: 'instant'});
    return;
  }
  if (hash.split('?')[0] === '#marketplace' || hash === '#store') {
    openPage('marketplace');
    const category = new URLSearchParams(hash.split('?')[1]).get('category');
    document.dispatchEvent(new CustomEvent('marketplace:open', {detail:category}));
    document.getElementById('market-return').hidden = !history.state?.fromSkillPacks;
    window.scrollTo({top:0, behavior:'instant'});
    return;
  }
  const target = hash.length > 1 && document.getElementById(hash.slice(1));
  const container = target && target.closest('[data-page]');
  const name = container ? container.dataset.page : 'overview';
  const changed = openPage(name);
  const savedField = history.state?.skillField;
  if (changed && hash === '#skillpacks' && savedField) {
    const field = skillFields[savedField.index];
    if (field) {
      field.focus({preventScroll:true});
      window.scrollBy({top:fieldViewportTop(field) - savedField.top, behavior:'instant'});
      return;
    }
  }
  if (hash === '#ecosystem' && history.state?.productCard) {
    const card = document.getElementById(history.state.productCard)?.closest('a.product');
    if (card) {
      selectTab(document.getElementById(card.parentElement.getAttribute('aria-labelledby')));
      card.focus({preventScroll:true});
    }
  }
  const behavior = changed ? 'instant' : 'smooth';
  const pageTop = !target || hash === '#home' || hash === '#overview' || hash === '#technology';
  if (pageTop) window.scrollTo({top: 0, behavior});
  else target.scrollIntoView({behavior});
}
window.addEventListener('hashchange', syncPage);
document.getElementById('ecosystem').addEventListener('click', event => {
  const card = event.target.closest('a.product');
  if (!card || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  history.replaceState({...history.state, productCard:card.querySelector('h3').id}, '', '#ecosystem');
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const dest = link.getAttribute('href');
  if (skillFields.includes(link)) {
    event.preventDefault();
    const skillField = {index:skillFields.indexOf(link), top:fieldViewportTop(link)};
    history.replaceState({...history.state, skillField}, '', '#skillpacks');
    history.pushState({fromSkillPacks:true}, '', dest);
    syncPage();
  } else if (dest === '#skillpacks' && history.state?.fromSkillPacks) {
    event.preventDefault();
    history.back();
  } else if (dest === location.hash) { event.preventDefault(); syncPage(); }
});
document.addEventListener('DOMContentLoaded', syncPage);

/* Neural field behind the heroes: drifting points that link when close. */
function neuralField(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, points = [], frame = 0, visible = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, w * h / 11000));
    points = Array.from({length: count}, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      r: Math.random() * 1.2 + .5, p: Math.random() * Math.PI * 2
    }));
  }
  function draw(t) {
    size();
    ctx.clearRect(0, 0, w, h);
    const reach = 130;
    for (const a of points) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < -20) a.x = w + 20; if (a.x > w + 20) a.x = -20;
      if (a.y < -20) a.y = h + 20; if (a.y > h + 20) a.y = -20;
    }
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < reach) {
          ctx.strokeStyle = `rgba(124,220,255,${(1 - d / reach) * .18})`;
          ctx.lineWidth = .6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const a of points) {
      const glow = .45 + .55 * Math.sin(t / 900 + a.p) ** 2;
      ctx.fillStyle = `rgba(${170 - 60 * glow | 0},${200 + 20 * glow | 0},255,${.35 + .5 * glow})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r + glow * .6, 0, Math.PI * 2); ctx.fill();
    }
  }
  function loop(t) { draw(t); frame = visible && !reducedMotion.matches ? requestAnimationFrame(loop) : 0; }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  }).observe(canvas);
  window.addEventListener('resize', () => { w = 0; if (!frame) draw(performance.now()); });
}
document.querySelectorAll('.field-canvas').forEach(neuralField);

/* Fade sections in as they scroll into view. */
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const selector = ['#company-page .section > *', '.stats > div', '.beats > li', '.product',
    '.spec-row', '.stage-list > li', '.safety-grid > article', '.limit-grid > li', '.people-grid > article',
    '.years > li', '.words > li', '.values > li', '.access-facts > div', '.flow > *'].join(',');
  const revealer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    revealer.unobserve(entry.target);
  }), {rootMargin: '0px 0px -8% 0px'});
  document.querySelectorAll(selector).forEach(el => {
    if (el.matches('.fields, .beats, .ecosystem-panel, .spec-rows, .stage-list, .safety-grid, .limit-grid, .people-grid, .years, .words, .values, .access-facts, .papers, .flow')) return;
    const siblings = [...el.parentElement.children];
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
    el.classList.add('reveal');
    revealer.observe(el);
  });
}

/* Milestone photos stay folded away until asked for. */
const photoToggle = document.querySelector('.photo-toggle');
photoToggle.addEventListener('click', () => {
  const open = photoToggle.getAttribute('aria-expanded') !== 'true';
  photoToggle.setAttribute('aria-expanded', String(open));
  photoToggle.querySelector('span').textContent = open ? 'Hide photos' : 'Show photos';
  document.getElementById('years').classList.toggle('show-photos', open);
});

/* Hardware galleries on the Technology page. */
const galleries = {
  tracers: [
    ['synaptic-tracer.webp', 'Synaptic tracer', 'A tracer particle bound at a synapse, rendered at molecular scale.'],
    ['tracer-cartridge.webp', 'Tracer cartridge', 'Single-use cartridges hold one infusion dose for the Prime stage.'],
    ['tracer-unit.webp', 'Infusion unit', 'The unit that delivers tracers over about 30 minutes.'],
    ['tracer-progress.webp', 'Infusion progress', 'The unit shows how much of the dose has been delivered.']
  ],
  sync: [
    ['sync-crown-2640.webp', 'Sync helmet', 'The crown that reads and writes through the tracers.'],
    ['sync-layers-2640.webp', 'Inside the helmet', 'Outer shell, read/write array, flex circuit, status rim and inner pads.'],
    ['sync-joint-2640.webp', 'Pivot joint', 'The joint that lowers the helmet into place over the head.'],
    ['crown-tile.webp', 'Read/write tile', 'One of the tiles that make up the array.'],
    ['crown-datum-study.webp', 'Datum study', 'How the helmet locates itself against fixed points on the head.'],
    ['crown-harness-study.webp', 'Harness study', 'The arm and service loop that carry power and data to the crown.'],
    ['sync-in-studio.webp', 'In a Studio', 'A member seated under Sync during a Read.']
  ],
  map: [
    ['wiring-workstation.webp', 'Wiring-map workstation', 'Clinicians review a wiring map before it is loaded onto the Mirror.']
  ],
  core: [
    ['core.webp', 'Cognova Core', 'The cabinet that holds the neuromorphic array.'],
    ['mirror-bay.webp', 'Mirror bay', 'Each bay loads one wiring map as a Mirror, which is erased after Write.'],
    ['core-card.webp', 'Core unit', 'A Core unit as installed in a Studio.']
  ],
  studio: [
    ['stage-front-3840.webp', 'Studio chair', 'Members sit here for Prime, Read and Write.'],
    ['stage-side-3840.webp', 'Studio chair, side', 'The helmet arm folds back between sessions.'],
    ['stage-rear-3840.webp', 'Studio chair, rear', 'Power and data run through the base.'],
    ['prime-dock.webp', 'Prime dock', 'Where the infusion unit docks beside the chair.'],
    ['studio-write.webp', 'A Write session', 'Sync writes the verified delta, then the Mirror is erased.'],
    ['brand-write.webp', 'After the session', 'Changes settle over the following nights of sleep.']
  ]
};
const gallery = document.getElementById('gallery');
let galleryItems = [], galleryIndex = 0;
function showGalleryItem(i) {
  galleryIndex = (i + galleryItems.length) % galleryItems.length;
  const [file, title, caption] = galleryItems[galleryIndex];
  const img = gallery.querySelector('img');
  img.src = 'media/' + file; img.alt = title;
  gallery.querySelector('figcaption b').textContent = title;
  gallery.querySelector('figcaption span').textContent = caption;
  gallery.querySelector('.gallery-count').textContent = galleryItems.length > 1 ? `${galleryIndex + 1} / ${galleryItems.length}` : '';
  gallery.classList.toggle('single', galleryItems.length < 2);
}
document.querySelectorAll('.gallery-link').forEach(b => b.addEventListener('click', () => {
  galleryItems = galleries[b.dataset.gallery]; showGalleryItem(0); gallery.showModal();
}));
gallery.querySelector('.prev').addEventListener('click', () => showGalleryItem(galleryIndex - 1));
gallery.querySelector('.next').addEventListener('click', () => showGalleryItem(galleryIndex + 1));
gallery.querySelector('.gallery-close').addEventListener('click', () => gallery.close());
gallery.addEventListener('click', e => { if (e.target === gallery) gallery.close(); });
gallery.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showGalleryItem(galleryIndex - 1); if (e.key === 'ArrowRight') showGalleryItem(galleryIndex + 1); });
