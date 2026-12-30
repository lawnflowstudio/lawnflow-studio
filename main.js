/* ═══════════════════════════════════════════════════
   LAWNFLOW STUDIO — main.js
   GSAP animations + all interactive behaviors
═══════════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger, TextPlugin);

/* ═══ PRELOADER & RAPID INITIALIZATION ═══ */
let heroInitialized = false;
function triggerHeroAnimations() {
  if (heroInitialized) return;
  heroInitialized = true;
  initHeroAnimations();
}

let preloaderDismissed = false;
function dismissPreloader() {
  if (preloaderDismissed) return;
  preloaderDismissed = true;

  const preloader = document.getElementById('preloader');
  if (!preloader) {
    triggerHeroAnimations();
    return;
  }

  if (typeof gsap !== 'undefined') {
    const tl = gsap.timeline();
    tl.to('.preloader__star', {
      rotation: 180,
      duration: 0.35,
      ease: 'power2.out'
    })
    .to(preloader, {
      yPercent: -100,
      duration: 0.45,
      ease: 'power3.inOut',
      onComplete: () => {
        preloader.style.display = 'none';
        triggerHeroAnimations();
      }
    }, '-=0.1');
  } else {
    preloader.style.display = 'none';
    triggerHeroAnimations();
  }
}

// Rapid mobile dismiss: trigger after DOM is ready without waiting for heavy background assets
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(dismissPreloader, 180);
} else {
  document.addEventListener('DOMContentLoaded', () => setTimeout(dismissPreloader, 180));
}
window.addEventListener('load', dismissPreloader);

/* ═══ CUSTOM CURSOR ═══ */
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

if (window.matchMedia('(pointer: fine)').matches) {
  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.to(cursorDot, { x: mouseX, y: mouseY, duration: 0.1, ease: 'power2.out' });
  });

  function animRing() {
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;
    gsap.set(cursorRing, { x: ringX, y: ringY });
    requestAnimationFrame(animRing);
  }
  animRing();

  document.querySelectorAll('a, button, .filter-btn, .portfolio-item, .service-card, .pricing-card, .scrolling-box').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
  });
}

/* ═══ HERO ANIMATIONS ═══ */
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (document.getElementById('heroBadge')) {
    tl.from('#heroBadge', { opacity: 0, y: 16, duration: 0.5 });
  }
  if (document.getElementById('heroHeadline')) {
    tl.from('#heroHeadline', { opacity: 0, y: 24, duration: 0.6 }, '-=0.35');
  }
  if (document.getElementById('heroSub')) {
    tl.from('#heroSub', { opacity: 0, y: 18, duration: 0.55 }, '-=0.35');
  }
  if (document.getElementById('heroActions')) {
    tl.from('#heroActions', { opacity: 0, y: 16, duration: 0.5 }, '-=0.35');
  }
  if (document.getElementById('heroVisual')) {
    tl.from('#heroVisual', { opacity: 0, x: 30, duration: 0.7, ease: 'power4.out' }, '-=0.45');
  }
  if (document.getElementById('heroHowItWorks')) {
    tl.from('#heroHowItWorks', { opacity: 0, y: 20, duration: 0.6 }, '-=0.35');
  }

  // Spinning circular CTA with rounded text animation
  const circleSvg = document.querySelector('#heroCta .circle-text-svg');
  if (circleSvg) {
    const textSpin = gsap.to(circleSvg, {
      rotation: 360,
      duration: 16,
      ease: 'none',
      repeat: -1,
      transformOrigin: '50% 50%'
    });

    const heroCtaEl = document.getElementById('heroCta');
    if (heroCtaEl) {
      heroCtaEl.addEventListener('mouseenter', () => {
        gsap.to(textSpin, { timeScale: 2.2, duration: 0.4 });
      });
      heroCtaEl.addEventListener('mouseleave', () => {
        gsap.to(textSpin, { timeScale: 1, duration: 0.7 });
      });
    }
  }

  // Continuous bidirectional scrolling box image translation
  setupScrollingBoxes();

  // ScrollTrigger parallax translation on columns
  setupScrollParallax();

  // 3D Perspective Mouse Tilt
  setupHeroTilt();
}

/* ═══ SCROLLING BOX TRANSLATION (GSAP ANIMATION) ═══ */
function setupScrollingBoxes() {
  const track1 = document.getElementById('heroTrack1');
  const track2 = document.getElementById('heroTrack2');
  const scrollerContainer = document.getElementById('heroScrollerContainer');

  if (!track1 || !track2) return;

  let tween1, tween2;

  function initTracks() {
    const halfH1 = track1.scrollHeight / 2;
    const halfH2 = track2.scrollHeight / 2;

    if (halfH1 <= 0 || halfH2 <= 0) return;

    if (tween1) tween1.kill();
    if (tween2) tween2.kill();

    // Track 1 moves upwards continuously
    tween1 = gsap.to(track1, {
      y: -halfH1,
      duration: 22,
      ease: 'none',
      repeat: -1,
      modifiers: {
        y: gsap.utils.unitize((y) => parseFloat(y) % halfH1)
      }
    });

    // Track 2 moves downwards continuously
    gsap.set(track2, { y: -halfH2 });
    tween2 = gsap.to(track2, {
      y: 0,
      duration: 26,
      ease: 'none',
      repeat: -1,
      modifiers: {
        y: gsap.utils.unitize((y) => {
          let val = parseFloat(y);
          if (val > 0) val = -halfH2 + (val % halfH2);
          return val;
        })
      }
    });
  }

  // Initial calculation + after images load
  setTimeout(initTracks, 80);
  window.addEventListener('load', initTracks);
  window.addEventListener('resize', () => {
    clearTimeout(window._resizeTimer);
    window._resizeTimer = setTimeout(initTracks, 200);
  });

  // Hover slowdown: eases translation to slow-motion inspection speed
  if (scrollerContainer) {
    scrollerContainer.addEventListener('mouseenter', () => {
      if (tween1) gsap.to(tween1, { timeScale: 0.15, duration: 0.5 });
      if (tween2) gsap.to(tween2, { timeScale: 0.15, duration: 0.5 });
    });
    scrollerContainer.addEventListener('mouseleave', () => {
      if (tween1) gsap.to(tween1, { timeScale: 1, duration: 0.5 });
      if (tween2) gsap.to(tween2, { timeScale: 1, duration: 0.5 });
    });
  }
}

/* ═══ SCROLL-DRIVEN PARALLAX (SCROLLTRIGGER) ═══ */
function setupScrollParallax() {
  if (typeof ScrollTrigger === 'undefined') return;

  // Parallax on scroll: Column 1 translates further up, Column 2 pulls downwards
  gsap.to('#heroCol1', {
    y: -90,
    ease: 'none',
    scrollTrigger: {
      trigger: '#home',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });

  gsap.to('#heroCol2', {
    y: 70,
    ease: 'none',
    scrollTrigger: {
      trigger: '#home',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2
    }
  });
}

/* ═══ 3D MOUSE PERSPECTIVE TILT ═══ */
function setupHeroTilt() {
  const visual = document.getElementById('heroVisual');
  const container = document.getElementById('heroScrollerContainer');
  if (!visual || !container || !window.matchMedia('(pointer: fine)').matches) return;

  visual.addEventListener('mousemove', (e) => {
    const rect = visual.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(container, {
      rotationY: x * 10,
      rotationX: -y * 10,
      duration: 0.6,
      ease: 'power2.out',
      transformPerspective: 1200
    });
  });

  visual.addEventListener('mouseleave', () => {
    gsap.to(container, {
      rotationY: 0,
      rotationX: 0,
      duration: 0.8,
      ease: 'power3.out'
    });
  });
}

/* ═══ NAVBAR SCROLL BEHAVIOR ═══ */
const navbar = document.getElementById('navbar');

// Navbar adds scrolled background when scrolling down
ScrollTrigger.create({
  start: 'top -60px',
  onEnter:     () => { navbar.classList.add('scrolled'); },
  onLeaveBack: () => { navbar.classList.remove('scrolled'); },
});

/* ═══ MOBILE NAV (Legacy fallback only when site-shell drawer is absent) ═══ */
const hamburger = document.getElementById('hamburger');
if (hamburger && !document.getElementById('lfMobileDrawer')) {
  const mobileNav = document.createElement('div');
  mobileNav.className = 'mobile-nav';
  mobileNav.setAttribute('role', 'dialog');
  mobileNav.setAttribute('aria-modal', 'true');
  mobileNav.setAttribute('aria-label', 'Mobile Menu');
  mobileNav.innerHTML = `
    <button class="mobile-nav__close" id="mobileClose" aria-label="Close menu">✕</button>
    <div class="mobile-nav__links">
      <a href="index.html" class="mobile-link">Home</a>
      <a href="problems.html" class="mobile-link">Problems</a>
      <a href="solution.html" class="mobile-link">Solution</a>
      <a href="projects.html" class="mobile-link">Projects</a>
      <a href="reviews.html" class="mobile-link">Reviews</a>
      <a href="contact.html" class="mobile-link">Contact</a>
    </div>
    <a href="contact.html" class="btn btn--primary mobile-nav__cta" id="mobileNavCta">Place Order (88% Off) &rarr;</a>
  `;
  document.body.appendChild(mobileNav);

  const openMobileNav = () => {
    mobileNav.classList.add('open');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
  };
  const closeMobileNav = () => {
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  };
  hamburger.addEventListener('click', openMobileNav);
  mobileNav.querySelector('#mobileClose')?.addEventListener('click', closeMobileNav);
  mobileNav.querySelectorAll('.mobile-link, .mobile-nav__cta').forEach((el) => {
    el.addEventListener('click', closeMobileNav);
  });
}

const mobileCloseBtn = document.getElementById('mobileClose');
if (mobileCloseBtn) {
  mobileCloseBtn.addEventListener('click', closeMobileNav);
}

mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileNav);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
    closeMobileNav();
  }
});

/* ═══ SCROLL REVEAL — Generic ═══ */
function revealOnScroll(selector, opts = {}) {
  const defaults = {
    y: 40, opacity: 0, duration: 0.8, stagger: 0.12,
    ease: 'power3.out', start: 'top 88%'
  };
  const o = { ...defaults, ...opts };

  gsap.from(selector, {
    scrollTrigger: {
      trigger: selector,
      start: o.start,
    },
    y: o.y, opacity: o.opacity,
    duration: o.duration,
    stagger: o.stagger,
    ease: o.ease,
  });
}

// Section headers
gsap.utils.toArray('.section-tag').forEach(el => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 88%' },
    opacity: 0, x: -20, duration: 0.6, ease: 'power3.out'
  });
});

gsap.utils.toArray('.section-title').forEach(el => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 88%' },
    opacity: 0, y: 30, duration: 0.8, ease: 'power3.out'
  });
});

gsap.utils.toArray('.section-desc').forEach(el => {
  gsap.from(el, {
    scrollTrigger: { trigger: el, start: 'top 90%' },
    opacity: 0, y: 20, duration: 0.7, ease: 'power2.out', delay: 0.15
  });
});

/* ═══ SERVICES 3-CARD PERSPECTIVE DECK ═══ */
gsap.from('.service-deck-card', {
  scrollTrigger: {
    trigger: '.services__deck',
    start: 'top 82%',
  },
  opacity: 0,
  y: 60,
  stagger: 0.15,
  duration: 0.9,
  ease: 'power3.out',
  clearProps: 'transform'
});

// Interactive step selector & card focus
const deckCards = document.querySelectorAll('.service-deck-card');
const sliderSteps = document.querySelectorAll('.slider-step');
const sliderPill = document.getElementById('sliderPill');

function setActiveStep(stepIndex) {
  sliderSteps.forEach(s => s.classList.remove('active'));
  const activeStep = document.querySelector(`.slider-step[data-step="${stepIndex}"]`);
  if (activeStep) activeStep.classList.add('active');

  if (sliderPill) {
    const leftPercent = ((stepIndex - 1) / 3) * 100;
    sliderPill.style.left = `${leftPercent}%`;
  }

  deckCards.forEach(card => {
    card.classList.remove('service-deck-card--active');
    if (card.dataset.index == stepIndex) {
      card.classList.add('service-deck-card--focused');
    } else {
      card.classList.remove('service-deck-card--focused');
    }
  });
}

sliderSteps.forEach(stepBtn => {
  stepBtn.addEventListener('click', () => {
    const step = parseInt(stepBtn.dataset.step, 10);
    setActiveStep(step);
  });
});

deckCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    const idx = parseInt(card.dataset.index, 10);
    setActiveStep(idx);
  });
});

/* ═══ ABOUT SECTION ═══ */
gsap.from('.about__img-wrap', {
  scrollTrigger: { trigger: '.about', start: 'top 75%' },
  opacity: 0, x: -60, duration: 1.0, ease: 'power4.out'
});
gsap.from(['.about__stat-pill--1', '.about__stat-pill--2'], {
  scrollTrigger: { trigger: '.about', start: 'top 75%' },
  opacity: 0, scale: 0.7,
  duration: 0.7, stagger: 0.2, delay: 0.4,
  ease: 'back.out(1.7)'
});
gsap.from('.about__feature', {
  scrollTrigger: { trigger: '.about__features', start: 'top 85%' },
  opacity: 0, x: -20,
  duration: 0.5, stagger: 0.1,
  ease: 'power3.out'
});
gsap.from('.about__btn', {
  scrollTrigger: { trigger: '.about__btn', start: 'top 90%' },
  opacity: 0, y: 20, duration: 0.6, ease: 'power2.out'
});

/* ═══ COUNTER ANIMATION ═══ */
function animateCounter(el) {
  const target = +el.dataset.target;
  gsap.to({ val: 0 }, {
    val: target,
    duration: 2,
    ease: 'power2.out',
    onUpdate: function() {
      el.textContent = Math.round(this.targets()[0].val);
    }
  });
}

// Hero counter
ScrollTrigger.create({
  trigger: '#heroCard2',
  start: 'top 90%',
  once: true,
  onEnter: () => {
    document.querySelectorAll('#heroCard2 .counter').forEach(animateCounter);
  }
});

// Stats section counters
ScrollTrigger.create({
  trigger: '.stats',
  start: 'top 80%',
  once: true,
  onEnter: () => {
    document.querySelectorAll('.stat-item__num').forEach(animateCounter);
  }
});

/* ═══ 3D PORTFOLIO DECK, KEYWORD SEARCH & PURE FULL ORIGINAL SIZE LIGHTBOX ═══ */
const portfolioPills = document.querySelectorAll('.portfolio-pill');
const deckPrevBtn = document.getElementById('deckPrevBtn');
const deckNextBtn = document.getElementById('deckNextBtn');
const projectModal = document.getElementById('projectModal');
const projectModalBackdrop = document.getElementById('projectModalBackdrop');
const projectModalClose = document.getElementById('projectModalClose');
const projectModalPrev = document.getElementById('projectModalPrev');
const projectModalNext = document.getElementById('projectModalNext');
const projectModalImg = document.getElementById('projectModalImg');
const projectModalCounter = document.getElementById('projectModalCounter');
const searchInput = document.getElementById('portfolioSearchInput');
const searchClearBtn = document.getElementById('portfolioSearchClear');

// Complete project dataset with categories and searchable keywords
const allProjects = [
  {
    id: 1,
    title: "Executive Lawn Care",
    categories: ["lawn", "website"],
    keywords: "executive lawn care website redesign collin county texas mowing conversion funnel",
    img: "Protfolio/High-Converting Website Redesign for Executive Lawn Care/mockup.png",
    link: "project-executive-lawn-care.html"
  },
  {
    id: 2,
    title: "GreenArtisans",
    categories: ["landscape", "website"],
    keywords: "greenartisans luxury landscaping outdoor living bespoke hardscapes garden",
    img: "Protfolio/Luxury Landscaping Website Design for GreenArtisans/GreatGarden Landscaping Website Mockup.png",
    link: "project-greenartisans.html"
  },
  {
    id: 3,
    title: "Greenly Lawn Care",
    categories: ["lawn", "website"],
    keywords: "greenly lawn care mobile-first responsive web design booking quotes",
    img: "Protfolio/Modern & Responsive Website Design for Greenly Lawn Care/Greenly Lawn Care Website Mockup.png",
    link: "project-greenly-lawn-care.html"
  },
  {
    id: 4,
    title: "Garden Paradise",
    categories: ["landscape", "website"],
    keywords: "garden paradise landscaping outdoor transformations minimalist clean",
    img: "Protfolio/Clean & Modern Landscaping Website for Garden Paradise/Garden Paradise Responsive Website Mockup.png",
    link: "project-garden-paradise.html"
  },
  {
    id: 5,
    title: "Evergreen Landscaping",
    categories: ["landscape", "lawn", "website"],
    keywords: "evergreen landscaping e-commerce store grass seed lawn care supplies booking",
    img: "Protfolio/E-Commerce & Service Website Design for Evergreen Landscaping/Evergreen Landscaping Desk Mockup.png",
    link: "project-evergreen-landscaping.html"
  },
  {
    id: 6,
    title: "J&B Lawn Services",
    categories: ["lawn", "website"],
    keywords: "j&b lawn services mowing maintenance lead generation quick quote yard slider",
    img: "Protfolio/Lead-Gen Website Design for J&B Lawn Services/J&B Lawn Services Product Mockup.png",
    link: "project-jb-lawn-services.html"
  },
  {
    id: 7,
    title: "TJH Outdoor LLC",
    categories: ["landscape", "website"],
    keywords: "tjh outdoor llc landscaping howell michigan livingston authority trust about us",
    img: "Protfolio/Trust-Building Website Design for TJH Outdoor LLC/TJH Outdoor Responsive Website Mockup.png",
    link: "project-tjh-outdoor.html"
  }
];

let currentCategory = 'all';
let currentSearchQuery = '';
let filteredProjects = [...allProjects];
let activeCenterIndex = 0;
let currentLightboxIndex = 0;

function getFilteredList() {
  const q = currentSearchQuery.trim().toLowerCase();
  return allProjects.filter(item => {
    const matchesCat = (currentCategory === 'all' || item.categories.includes(currentCategory));
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = (item.title + ' ' + item.categories.join(' ') + ' ' + item.keywords).toLowerCase();
    return haystack.includes(q);
  });
}

function renderDeck(direction = 0) {
  filteredProjects = getFilteredList();
  const deck = document.getElementById('portfolioDeck');
  if (!deck) return;

  if (filteredProjects.length === 0) {
    deck.innerHTML = `
      <div class="portfolio-empty-state">
        <h3>No projects found</h3>
        <p>No project images match "${currentSearchQuery}". Try another keyword or select a category above.</p>
        <button type="button" class="portfolio-empty-btn" id="portfolioResetBtn">View All Projects</button>
      </div>
    `;
    const resetBtn = document.getElementById('portfolioResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentCategory = 'all';
        currentSearchQuery = '';
        if (searchInput) searchInput.value = '';
        if (searchClearBtn) searchClearBtn.style.display = 'none';
        updateCategoryPills('all');
        renderDeck();
      });
    }
    return;
  }

  // Ensure activeCenterIndex is in range
  if (activeCenterIndex >= filteredProjects.length) {
    activeCenterIndex = 0;
  }
  if (activeCenterIndex < 0) {
    activeCenterIndex = Math.max(0, filteredProjects.length - 1);
  }

  deck.innerHTML = '';
  const N = filteredProjects.length;

  filteredProjects.forEach((project, idx) => {
    const card = document.createElement('div');
    card.className = 'portfolio-deck-card';
    card.dataset.index = String(idx);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View ${project.title} in full original size`);

    // Assign perspective positions centered around activeCenterIndex
    let diff = (idx - activeCenterIndex) % N;
    if (diff > N / 2) diff -= N;
    if (diff < -N / 2) diff += N;

    let pos = 'hidden';
    if (diff === 0) pos = '2'; // Center Hero Card
    else if (diff === -1 || (N === 2 && diff === 1)) pos = '1'; // Inner Left
    else if (diff === 1) pos = '3'; // Inner Right
    else if (diff === -2) pos = '0'; // Far Left
    else if (diff === 2) pos = '4'; // Far Right

    card.dataset.pos = pos;

    // Pure artwork presentation without logo names or text overlays
    card.innerHTML = `
      <img src="${project.img}" alt="${project.title}" class="deck-card-img" loading="lazy" />
      <div class="deck-card-expand-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 3 21 3 21 9"/>
          <polyline points="9 21 3 21 3 15"/>
          <line x1="21" y1="3" x2="14" y2="10"/>
          <line x1="3" y1="21" x2="10" y2="14"/>
        </svg>
        <span>Full Size</span>
      </div>
    `;

    // Click handler: opens full original size image viewer directly
    card.addEventListener('click', () => {
      openOriginalSizeLightbox(idx);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openOriginalSizeLightbox(idx);
      }
    });

    deck.appendChild(card);
  });

  if (typeof gsap !== 'undefined' && direction !== 0) {
    gsap.fromTo('.portfolio-deck-card:not([data-pos="hidden"])',
      { x: -direction * 30, opacity: 0.8 },
      { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.03 }
    );
  }
}

// Deck navigation arrows
function shiftPortfolioDeck(direction) {
  if (filteredProjects.length <= 1) return;
  activeCenterIndex = (activeCenterIndex + direction + filteredProjects.length) % filteredProjects.length;
  renderDeck(direction);
}

if (deckPrevBtn) {
  deckPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    shiftPortfolioDeck(-1);
  });
}

if (deckNextBtn) {
  deckNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    shiftPortfolioDeck(1);
  });
}

// ─── PURE FULL ORIGINAL SIZE IMAGE LIGHTBOX ───
function openOriginalSizeLightbox(index) {
  if (!projectModal || filteredProjects.length === 0) return;
  currentLightboxIndex = (index + filteredProjects.length) % filteredProjects.length;
  renderLightboxImage();
  projectModal.classList.add('active');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (typeof gsap !== 'undefined') {
    gsap.fromTo('.project-modal__original-img',
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' }
    );
  }
}

function renderLightboxImage(direction = 0) {
  const project = filteredProjects[currentLightboxIndex];
  if (!project || !projectModalImg) return;

  projectModalImg.src = project.img;
  projectModalImg.alt = project.title;

  if (projectModalCounter) {
    projectModalCounter.textContent = `${String(currentLightboxIndex + 1).padStart(2, '0')} / ${String(filteredProjects.length).padStart(2, '0')}`;
  }

  // Synchronize background deck center with lightbox
  activeCenterIndex = currentLightboxIndex;
  renderDeck(0);

  if (typeof gsap !== 'undefined' && direction !== 0) {
    gsap.fromTo(projectModalImg,
      { opacity: 0, x: direction * 40 },
      { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' }
    );
  }
}

function lightboxStep(direction) {
  if (filteredProjects.length <= 1) return;
  currentLightboxIndex = (currentLightboxIndex + direction + filteredProjects.length) % filteredProjects.length;
  renderLightboxImage(direction);
}

function closeOriginalSizeLightbox() {
  if (!projectModal) return;
  projectModal.classList.remove('active');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

if (projectModalClose) projectModalClose.addEventListener('click', closeOriginalSizeLightbox);
if (projectModalBackdrop) projectModalBackdrop.addEventListener('click', closeOriginalSizeLightbox);
if (projectModalPrev) projectModalPrev.addEventListener('click', () => lightboxStep(-1));
if (projectModalNext) projectModalNext.addEventListener('click', () => lightboxStep(1));

// Keyboard navigation (arrows and escape)
window.addEventListener('keydown', (e) => {
  const isModalActive = projectModal && projectModal.classList.contains('active');
  if (isModalActive) {
    if (e.key === 'Escape') {
      closeOriginalSizeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      lightboxStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      lightboxStep(1);
    }
  } else {
    const portfolioSec = document.getElementById('portfolio');
    if (portfolioSec) {
      const rect = portfolioSec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
      if (inView) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          shiftPortfolioDeck(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          shiftPortfolioDeck(1);
        }
      }
    }
  }
});

// Category filter pills handling
function updateCategoryPills(cat) {
  portfolioPills.forEach(pill => {
    const isMatch = (pill.getAttribute('data-filter') === cat);
    pill.classList.toggle('active', isMatch);
    pill.setAttribute('aria-selected', isMatch ? 'true' : 'false');
  });
}

portfolioPills.forEach(pill => {
  pill.addEventListener('click', () => {
    const selectedCat = pill.getAttribute('data-filter');
    currentCategory = selectedCat;
    currentSearchQuery = '';
    if (searchInput) searchInput.value = '';
    if (searchClearBtn) searchClearBtn.style.display = 'none';

    updateCategoryPills(selectedCat);
    activeCenterIndex = 0;
    renderDeck();
  });
});

// Realtime keyword search input handling
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    currentSearchQuery = e.target.value;
    if (searchClearBtn) {
      searchClearBtn.style.display = currentSearchQuery.length > 0 ? 'block' : 'none';
    }

    const qLower = currentSearchQuery.trim().toLowerCase();
    if (qLower === 'lawn' || qLower === 'lawn care') {
      currentCategory = 'lawn';
      updateCategoryPills('lawn');
    } else if (qLower === 'landscape' || qLower === 'landscaping') {
      currentCategory = 'landscape';
      updateCategoryPills('landscape');
    } else if (qLower === 'pressure' || qLower === 'pressure washing' || qLower === 'wash') {
      currentCategory = 'pressure';
      updateCategoryPills('pressure');
    } else if (qLower === 'logo' || qLower === 'logo design') {
      currentCategory = 'logo';
      updateCategoryPills('logo');
    }

    activeCenterIndex = 0;
    renderDeck();
  });
}

if (searchClearBtn) {
  searchClearBtn.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    currentSearchQuery = '';
    searchClearBtn.style.display = 'none';
    activeCenterIndex = 0;
    renderDeck();
  });
}

// Initial render of all projects
renderDeck();

// GSAP Animations
if (typeof gsap !== 'undefined') {
  gsap.from('.portfolio__header', {
    scrollTrigger: { trigger: '.portfolio', start: 'top 82%' },
    opacity: 0,
    y: 35,
    duration: 0.8,
    ease: 'power3.out'
  });

  gsap.from('.projects-slider-outer', {
    scrollTrigger: { trigger: '.portfolio', start: 'top 80%' },
    opacity: 0,
    y: 40,
    duration: 0.85,
    ease: 'power3.out'
  });
}

/* ═══ PRICING ═══ */
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.from('.pricing__header', {
    scrollTrigger: { trigger: '.pricing', start: 'top 82%', once: true },
    opacity: 0,
    y: 30,
    duration: 0.8,
    ease: 'power3.out',
    clearProps: 'all'
  });

  gsap.from('.pricing-card', {
    scrollTrigger: { trigger: '.pricing__grid', start: 'top 82%', once: true },
    opacity: 0,
    y: 45,
    duration: 0.85,
    stagger: 0.15,
    ease: 'power3.out',
    clearProps: 'all',
    onComplete: () => {
      gsap.set('.pricing-card', { clearProps: 'transform,opacity' });
    }
  });
}

/* ═══ CLIENT REVIEWS — INFINITE AUTO-SCROLLING CAROUSEL ═══ */
function initReviewsCarousel() {
  const track = document.getElementById('clientReviewsTrack');
  const prevBtn = document.getElementById('reviewsPrev');
  const nextBtn = document.getElementById('reviewsNext');
  if (!track) return;

  const originalCards = Array.from(track.querySelectorAll('.client-review-card:not(.clone)'));
  const totalCards = originalCards.length;
  if (totalCards === 0) return;

  // Calculate visible count based on viewport
  function getVisibleCount() {
    if (window.innerWidth < 641) return 1;
    if (window.innerWidth < 993) return 2;
    return 3;
  }

  let visibleCount = getVisibleCount();

  // Clone cards for infinite loop: prepend last N clones, append first N clones
  function setupClones() {
    track.querySelectorAll('.clone').forEach(c => c.remove());

    const cloneCount = visibleCount + 1;

    for (let i = 0; i < cloneCount; i++) {
      const clone = originalCards[i % totalCards].cloneNode(true);
      clone.classList.add('clone');
      clone.removeAttribute('data-index');
      track.appendChild(clone);
    }

    for (let i = cloneCount - 1; i >= 0; i--) {
      const clone = originalCards[totalCards - 1 - (i % totalCards)].cloneNode(true);
      clone.classList.add('clone');
      clone.removeAttribute('data-index');
      track.insertBefore(clone, track.firstChild);
    }
  }

  setupClones();

  let currentIndex = 0;
  let isAnimating = false;
  let autoTimer = null;
  let isPaused = false;

  function getCardWidth() {
    const first = track.querySelector('.client-review-card');
    if (!first || first.offsetWidth === 0) {
      const wrap = track.parentElement;
      const wrapWidth = wrap ? wrap.offsetWidth : window.innerWidth;
      const v = getVisibleCount();
      return (wrapWidth / v);
    }
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.gap) || 24;
    return first.offsetWidth + gap;
  }

  function getCloneCount() {
    return getVisibleCount() + 1;
  }

  function setInitialPosition() {
    const cardWidth = getCardWidth();
    const cloneCount = getCloneCount();
    const offset = -(cloneCount + currentIndex) * cardWidth;
    gsap.set(track, { x: offset });
  }

  // Update featured card styling
  function updateFeatured() {
    track.querySelectorAll('.client-review-card').forEach(c => c.classList.remove('is-featured'));
    const allCards = track.querySelectorAll('.client-review-card');
    const cloneCount = getCloneCount();
    const targetIdx = cloneCount + currentIndex;
    const centerOffset = Math.floor(visibleCount / 2);
    const featuredIdx = targetIdx + centerOffset;
    if (allCards[featuredIdx]) {
      allCards[featuredIdx].classList.add('is-featured');
    }
  }

  // Request animation frame to ensure widths are properly calculated
  requestAnimationFrame(() => {
    setInitialPosition();
    updateFeatured();
  });

  function slideTo(index, duration) {
    if (isAnimating) return;
    isAnimating = true;
    duration = duration || 0.65;

    currentIndex = index;
    const cardWidth = getCardWidth();
    const cloneCount = getCloneCount();
    const offset = -(cloneCount + currentIndex) * cardWidth;

    updateFeatured();

    gsap.to(track, {
      x: offset,
      duration: duration,
      ease: 'power3.inOut',
      onComplete: () => {
        if (currentIndex >= totalCards) {
          currentIndex = 0;
          const snapOffset = -(cloneCount) * cardWidth;
          gsap.set(track, { x: snapOffset });
          updateFeatured();
        } else if (currentIndex < 0) {
          currentIndex = totalCards - 1;
          const snapOffset = -(cloneCount + currentIndex) * cardWidth;
          gsap.set(track, { x: snapOffset });
          updateFeatured();
        }
        isAnimating = false;
      }
    });
  }

  function nextSlide() { slideTo(currentIndex + 1); }
  function prevSlide() { slideTo(currentIndex - 1); }

  if (prevBtn) prevBtn.addEventListener('click', () => { resetAutoPlay(); prevSlide(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { resetAutoPlay(); nextSlide(); });

  function startAutoPlay() {
    stopAutoPlay();
    autoTimer = setInterval(() => {
      if (!isPaused) nextSlide();
    }, 4000);
  }

  function stopAutoPlay() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  track.addEventListener('mouseenter', () => { isPaused = true; });
  track.addEventListener('mouseleave', () => { isPaused = false; });

  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    isPaused = true;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      resetAutoPlay();
      if (diff > 0) nextSlide(); else prevSlide();
    }
    isPaused = false;
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newVisible = getVisibleCount();
      visibleCount = newVisible;
      setupClones();
      if (currentIndex >= totalCards) currentIndex = 0;
      setInitialPosition();
      updateFeatured();
    }, 150);
  });

  startAutoPlay();
}

/* ═══ PROJECTS — AUTOMATED GSAP SMOOTH SLIDER CAROUSEL ═══ */
function initProjectsCarousel() {
  const track = document.getElementById('projectsCarouselTrack');
  const prevBtn = document.getElementById('projectsCarouselPrev');
  const nextBtn = document.getElementById('projectsCarouselNext');
  const counterEl = document.getElementById('projectsCarouselCounter');
  const wrap = document.getElementById('projectsCarouselWrap');
  if (!track) return;

  const originalCards = Array.from(track.querySelectorAll('.project-demo-card:not(.clone)'));
  const totalCards = originalCards.length;
  if (totalCards === 0) return;

  function getVisibleCount() {
    if (window.innerWidth < 681) return 1;
    if (window.innerWidth < 1081) return 2;
    return 3;
  }

  let visibleCount = getVisibleCount();

  function setupClones() {
    track.querySelectorAll('.clone').forEach(c => c.remove());
    const cloneCount = visibleCount + 1;

    for (let i = 0; i < cloneCount; i++) {
      const clone = originalCards[i % totalCards].cloneNode(true);
      clone.classList.add('clone');
      clone.removeAttribute('data-index');
      track.appendChild(clone);
    }

    for (let i = cloneCount - 1; i >= 0; i--) {
      const clone = originalCards[totalCards - 1 - (i % totalCards)].cloneNode(true);
      clone.classList.add('clone');
      clone.removeAttribute('data-index');
      track.insertBefore(clone, track.firstChild);
    }
  }

  setupClones();

  let currentIndex = 0;
  let isAnimating = false;
  let autoTimer = null;
  let isPaused = false;

  function getCardWidth() {
    const first = track.querySelector('.project-demo-card');
    if (!first || first.offsetWidth === 0) {
      const wrapWidth = wrap ? wrap.offsetWidth : window.innerWidth;
      return wrapWidth / getVisibleCount();
    }
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.gap) || 28;
    return first.offsetWidth + gap;
  }

  function getCloneCount() {
    return getVisibleCount() + 1;
  }

  function setInitialPosition() {
    const cardWidth = getCardWidth();
    const cloneCount = getCloneCount();
    const offset = -(cloneCount + currentIndex) * cardWidth;
    gsap.set(track, { x: offset });
  }

  function updateCounter() {
    if (!counterEl) return;
    const activeNum = ((currentIndex % totalCards) + totalCards) % totalCards + 1;
    counterEl.textContent = `${String(activeNum).padStart(2, '0')} / ${String(totalCards).padStart(2, '0')}`;
  }

  requestAnimationFrame(() => {
    setInitialPosition();
    updateCounter();
  });

  function slideTo(index, duration = 0.75) {
    if (isAnimating) return;
    isAnimating = true;

    currentIndex = index;
    const cardWidth = getCardWidth();
    const cloneCount = getCloneCount();
    const offset = -(cloneCount + currentIndex) * cardWidth;

    updateCounter();

    gsap.to(track, {
      x: offset,
      duration: duration,
      ease: 'power3.inOut',
      onComplete: () => {
        if (currentIndex >= totalCards) {
          currentIndex = 0;
          const resetOffset = -(cloneCount + currentIndex) * cardWidth;
          gsap.set(track, { x: resetOffset });
        } else if (currentIndex < 0) {
          currentIndex = totalCards - 1;
          const resetOffset = -(cloneCount + currentIndex) * cardWidth;
          gsap.set(track, { x: resetOffset });
        }
        updateCounter();
        isAnimating = false;
      }
    });
  }

  function nextSlide() {
    slideTo(currentIndex + 1);
  }

  function prevSlide() {
    slideTo(currentIndex - 1);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      resetAutoTimer();
      nextSlide();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      resetAutoTimer();
      prevSlide();
    });
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoTimer = setInterval(() => {
      if (!isPaused) nextSlide();
    }, 4200);
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function resetAutoTimer() {
    stopAutoPlay();
    startAutoPlay();
  }

  if (wrap) {
    wrap.addEventListener('mouseenter', () => { isPaused = true; });
    wrap.addEventListener('mouseleave', () => { isPaused = false; });
  }

  window.addEventListener('resize', () => {
    visibleCount = getVisibleCount();
    setupClones();
    setInitialPosition();
  });

  // Touch support for mobile swipe
  let touchStartX = 0;
  let touchEndX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    isPaused = true;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    isPaused = false;
    resetAutoTimer();
  }, { passive: true });

  startAutoPlay();
}

if (document.readyState === 'complete') {
  initReviewsCarousel();
  initProjectsCarousel();
} else {
  window.addEventListener('load', () => {
    setTimeout(initReviewsCarousel, 100);
    setTimeout(initProjectsCarousel, 120);
  });
}

/* ═══ CONTACT FORM ═══ */
gsap.from('.contact-cta__left', {
  scrollTrigger: { trigger: '.contact-cta', start: 'top 80%' },
  opacity: 0, x: -50, duration: 0.9, ease: 'power4.out'
});
gsap.from('.contact-form', {
  scrollTrigger: { trigger: '.contact-cta', start: 'top 80%' },
  opacity: 0, x: 50, duration: 0.9, ease: 'power4.out'
});

// Form submission
const contactForm = document.getElementById('contactForm');
const submitBtn   = document.getElementById('submitBtn');

if (contactForm && submitBtn) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const original = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.textContent = '✓ Message Sent!';
      submitBtn.style.background = '#30DACA';

      gsap.from(submitBtn, { scale: 0.9, duration: 0.4, ease: 'back.out(2)' });

      setTimeout(() => {
        submitBtn.textContent = original;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
        contactForm.reset();
      }, 3000);
    }, 1200);
  });
}

/* ═══ FOOTER ═══ */
gsap.from('.footer__brand', {
  scrollTrigger: { trigger: '.footer', start: 'top 90%' },
  opacity: 0, y: 30, duration: 0.7, ease: 'power2.out'
});
gsap.from('.footer__links', {
  scrollTrigger: { trigger: '.footer', start: 'top 90%' },
  opacity: 0, y: 30, duration: 0.7, stagger: 0.1, delay: 0.2, ease: 'power2.out'
});

/* ═══ PARALLAX — Hero deco blobs ═══ */
gsap.to('.hero__deco--1', {
  scrollTrigger: { trigger: '.hero', scrub: 1.5 },
  y: -100, ease: 'none'
});
gsap.to('.hero__deco--2', {
  scrollTrigger: { trigger: '.hero', scrub: 2 },
  y: 80, ease: 'none'
});

/* ═══ PARALLAX — About image ═══ */
gsap.to('.about__img', {
  scrollTrigger: {
    trigger: '.about',
    scrub: 1.5,
    start: 'top bottom',
    end: 'bottom top'
  },
  yPercent: -8,
  ease: 'none'
});

/* ═══ ACTIVE NAV LINK ON SCROLL ═══ */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.navbar__link');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle(
          'active-link',
          link.getAttribute('href') === '#' + entry.target.id
        );
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => observer.observe(s));

/* ═══ HOVER TILT on service cards ═══ */
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect  = card.getBoundingClientRect();
    const xPct  = (e.clientX - rect.left) / rect.width  - 0.5;
    const yPct  = (e.clientY - rect.top)  / rect.height - 0.5;
    gsap.to(card, {
      rotateX: -yPct * 8,
      rotateY:  xPct * 8,
      duration: 0.4,
      ease: 'power2.out',
      transformPerspective: 600
    });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
  });
});

/* ═══ SCROLL PROGRESS BAR ═══ */
const progressBar = document.createElement('div');
progressBar.style.cssText = `
  position: fixed; top: 0; left: 0; height: 3px;
  background: linear-gradient(90deg, #88EE94, #30DACA);
  z-index: 9998; width: 0%; transition: width 0.1s linear;
  border-radius: 0 2px 2px 0;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
  const scrollTop  = document.documentElement.scrollTop;
  const scrollMax  = document.documentElement.scrollHeight - window.innerHeight;
  const pct = (scrollTop / scrollMax) * 100;
  progressBar.style.width = pct + '%';
});

/* ═══ TICKER pause on hover ═══ */
const tickerTrack = document.querySelector('.ticker-track');
if (tickerTrack) {
  tickerTrack.addEventListener('mouseenter', () => {
    tickerTrack.style.animationPlayState = 'paused';
  });
  tickerTrack.addEventListener('mouseleave', () => {
    tickerTrack.style.animationPlayState = 'running';
  });
}



/* ═══ FAQ ACCORDION INTERACTION ═══ */
const faqItems = document.querySelectorAll('.faq-item');
if (faqItems.length > 0) {
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isAlreadyActive = item.classList.contains('active');

      // Close all other items smoothly
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherBtn = otherItem.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isAlreadyActive) {
        item.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Entrance scroll animation
  if (typeof gsap !== 'undefined') {
    gsap.from('.faq__left > *', {
      scrollTrigger: {
        trigger: '.faq',
        start: 'top 82%',
      },
      opacity: 0,
      y: 35,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out'
    });

    gsap.from('.faq-item', {
      scrollTrigger: {
        trigger: '.faq__accordion',
        start: 'top 85%',
      },
      opacity: 0,
      y: 28,
      stagger: 0.08,
      duration: 0.7,
      ease: 'power3.out'
    });
  }
}

/* ═══ PRICING SECTION INTERACTIONS & GSAP ANIMATIONS ═══ */
document.querySelectorAll('.pricing-card__btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const plan = btn.getAttribute('data-plan') || 'Selected Package';
    const amount = btn.closest('.pricing-card')?.querySelector('.pricing-card__amount')?.textContent || '';
    const emailInput = document.getElementById('ctaEmailInput');
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (emailInput) {
      setTimeout(() => {
        emailInput.focus();
        if (amount) {
          emailInput.setAttribute('placeholder', `Enter email for ${plan} ($${amount})`);
        }
      }, 500);
    }
  });
});


/* ═══ ABOUT SECTION & VIDEO LIGHTBOX MODAL ═══ */
const videoModal = document.getElementById('videoModal');
const videoModalClose = document.getElementById('videoModalClose');
const videoModalBackdrop = document.getElementById('videoModalBackdrop');
const videoModalIframe = document.getElementById('videoModalIframe');
const aboutVideoCard = document.getElementById('aboutVideoCard');
const aboutPlayBtn = document.getElementById('aboutPlayBtn');

function openVideoModal() {
  if (!videoModal || !videoModalIframe) return;
  const videoSrc = videoModalIframe.getAttribute('data-src');
  if (videoSrc && !videoModalIframe.src) {
    videoModalIframe.src = videoSrc;
  }
  videoModal.classList.add('active');
  videoModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
  if (!videoModal || !videoModalIframe) return;
  videoModal.classList.remove('active');
  videoModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  // reset src so video stops playing
  videoModalIframe.src = '';
}

if (aboutVideoCard) {
  aboutVideoCard.addEventListener('click', () => {
    openVideoModal();
  });
  aboutVideoCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openVideoModal();
    }
  });
}

if (aboutPlayBtn) {
  aboutPlayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openVideoModal();
  });
}

if (videoModalClose) {
  videoModalClose.addEventListener('click', closeVideoModal);
}
if (videoModalBackdrop) {
  videoModalBackdrop.addEventListener('click', closeVideoModal);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && videoModal && videoModal.classList.contains('active')) {
    closeVideoModal();
  }
});

// About Counter Animation & Entrance
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  ScrollTrigger.create({
    trigger: '.about__card',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      document.querySelectorAll('.about-counter').forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target') || '0', 10);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            counter.textContent = Math.floor(obj.val);
          }
        });
      });
    }
  });

  gsap.from('.about__card', {
    scrollTrigger: {
      trigger: '.about',
      start: 'top 82%',
    },
    opacity: 0,
    y: 40,
    duration: 0.85,
    ease: 'power3.out'
  });
}

/* ═══ CTA CARD & SCROLL TO TOP ═══ */
const scrollTopBtn = document.getElementById('scrollTopBtn');
if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ═══ FREE DEMO REQUEST FORM & AUTOMATION ═══ */
(function initDemoForm() {
  const form = document.getElementById('demoForm');
  if (!form) return;

  const SECURITY_TOKEN = 'lawnflow_sec_99a8b7c6d5';
  const GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwwGRwf9htVPdKpnIb_q-cTP8cikzi2B3-M4Su_t1pr2XYqseITD8KEHLS5HFjqS0awYw/exec';

  const nameInput = document.getElementById('demoName');
  const businessInput = document.getElementById('demoBusiness');
  const emailInput = document.getElementById('demoEmail');
  const briefInput = document.getElementById('demoBrief');
  const requestTypeSelect = document.getElementById('demoRequestType');
  const packageSelect = document.getElementById('demoPackage');
  const submitBtn = document.getElementById('demoSubmitBtn');
  const successBox = document.getElementById('demoFormSuccess');

  const nameError = document.getElementById('demoNameError');
  const businessError = document.getElementById('demoBusinessError');
  const emailError = document.getElementById('demoEmailError');
  const briefError = document.getElementById('demoBriefError');

  // Spinning circular CTA badge scrolls down & focuses name field
  const ctaCircleBtn = document.getElementById('ctaCircleBtn');
  if (ctaCircleBtn) {
    ctaCircleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const wrap = document.getElementById('demoFormWrap');
      if (wrap) {
        wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (nameInput && typeof nameInput.focus === 'function') {
        setTimeout(() => nameInput.focus(), 300);
      }
    });
  }

  // Pricing & CTA buttons pre-select package/action and focus form
  document.querySelectorAll('.pricing-card__btn, .pricing-card__demo-link, .pricing-care-btn, [data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const planName = btn.getAttribute('data-plan');
      const actionType = btn.getAttribute('data-action');

      if (actionType && requestTypeSelect) {
        for (const opt of requestTypeSelect.options) {
          if (opt.value.toLowerCase() === actionType.toLowerCase()) {
            requestTypeSelect.value = opt.value;
            break;
          }
        }
      }

      if (planName && packageSelect) {
        for (const opt of packageSelect.options) {
          if (opt.value === planName) {
            packageSelect.value = opt.value;
            break;
          }
        }
      }

      if (planName) {
        try {
          sessionStorage.setItem('lawnflow_selected_plan', planName);
        } catch (err) {}
      }
      if (nameInput && typeof nameInput.focus === 'function') {
        setTimeout(() => nameInput.focus(), 400);
      }
    });
  });

  // Clear errors on input
  if (nameInput && nameError) {
    nameInput.addEventListener('input', () => nameError.classList.remove('show'));
  }
  if (businessInput && businessError) {
    businessInput.addEventListener('input', () => businessError.classList.remove('show'));
  }
  if (emailInput && emailError) {
    emailInput.addEventListener('input', () => emailError.classList.remove('show'));
  }
  if (briefInput && briefError) {
    briefInput.addEventListener('input', () => briefError.classList.remove('show'));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = nameInput ? nameInput.value.trim() : '';
    const business = businessInput ? businessInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const brief = briefInput ? briefInput.value.trim() : '';

    let hasError = false;

    if (!name) {
      if (nameError) nameError.classList.add('show');
      if (!hasError && nameInput) nameInput.focus();
      hasError = true;
    } else if (nameError) {
      nameError.classList.remove('show');
    }

    if (!business) {
      if (businessError) businessError.classList.add('show');
      if (!hasError && businessInput) businessInput.focus();
      hasError = true;
    } else if (businessError) {
      businessError.classList.remove('show');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      if (emailError) emailError.classList.add('show');
      if (!hasError && emailInput) emailInput.focus();
      hasError = true;
    } else if (emailError) {
      emailError.classList.remove('show');
    }

    if (!brief) {
      if (briefError) briefError.classList.add('show');
      if (!hasError && briefInput) briefInput.focus();
      hasError = true;
    } else if (briefError) {
      briefError.classList.remove('show');
    }

    if (hasError) return;

    let chosenPlan = packageSelect ? packageSelect.value : 'Standard Growth Website ($30 — 7 Days)';
    const requestType = requestTypeSelect ? requestTypeSelect.value : 'Place Order';
    try {
      if (!packageSelect) {
        const stored = sessionStorage.getItem('lawnflow_selected_plan');
        if (stored) chosenPlan = stored;
      }
    } catch (e) {}

    // Submit button loading state
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Sending to lawnflowstudio@gmail.com...</span>`;
    }

    const customerData = {
      token: SECURITY_TOKEN,
      timestamp: new Date().toLocaleString('en-US', { timeZoneName: 'short' }),
      name: name,
      email: email,
      business_name: business,
      businessName: business,
      project_brief: brief,
      details: brief,
      request_type: requestType,
      package: `${requestType} — ${chosenPlan}`,
      source: 'Website Order & Free Demo Form'
    };

    // Action 1: Instant sync to Google Sheets & Gmail notification alert
    try {
      fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(customerData)
      })
      .then(() => console.log('✅ Demo Lead synced to Google Sheets & Gmail alert'))
      .catch((err) => console.error('Demo Lead Google Sheets error:', err));
    } catch (err) {}

    // Action 2: Save locally in browser database
    try {
      const existing = JSON.parse(localStorage.getItem('lawnflow_demo_leads') || '[]');
      existing.unshift(customerData);
      localStorage.setItem('lawnflow_demo_leads', JSON.stringify(existing));
      localStorage.setItem('lawnflow_form_leads', JSON.stringify(existing));
    } catch (err) {}

    // Action 3: Send to lawnflowstudio@gmail.com via FormSubmit in background (with timeout safety)
    const formSubmitPayload = {
      name: name,
      business_name: business,
      email: email,
      request_type: requestType,
      project_brief: brief,
      package_interested: chosenPlan,
      _subject: `🌿 New Lawnflow Studio ${requestType}: ${business} (${name})`,
      _template: 'table',
      _captcha: 'false'
    };

    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 4000) : null;
      fetch('https://formsubmit.co/ajax/lawnflowstudio@gmail.com', {
        method: 'POST',
        signal: controller ? controller.signal : undefined,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formSubmitPayload)
      })
      .then(() => {
        if (timeoutId) clearTimeout(timeoutId);
        console.log('✅ FormSubmit dispatched');
      })
      .catch(() => {
        if (timeoutId) clearTimeout(timeoutId);
      });
    } catch (err) {
      console.warn('FormSubmit notice:', err);
    }

    // Action 4: Prepare WhatsApp optional fast-contact URL
    const waText = `Hi Lawnflow Studio! I just sent a free website demo request.\nName: ${name}\nBusiness: ${business}\nEmail: ${email}\nBrief: ${brief}`;
    const waUrl = `https://wa.me/8801355246414?text=${encodeURIComponent(waText)}`;

    // Show on-screen confirmation
    if (successBox) {
      successBox.style.display = 'block';
      successBox.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:8px;">
          <span style="color:#15803d; font-weight:800; font-size:1.02rem;">🎉 Thank you, ${name}!</span>
          <span style="color:#166534; font-size:0.92rem; line-height:1.5;">Your free website demo request for <strong>${business}</strong> has been sent directly to our team inbox (<strong>lawnflowstudio@gmail.com</strong>). We will review your brief and prepare your custom preview!</span>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="margin-top:8px; display:inline-flex; align-items:center; gap:6px; background:#111111; color:#ffffff; padding:10px 20px; border-radius:100px; font-weight:700; font-size:0.86rem; text-decoration:none;">
            <span>Need a faster reply? Chat on WhatsApp &rarr;</span>
          </a>
        </div>
      `;
      successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>✓ Request Sent Successfully!</span>`;
    }

    form.reset();
  });
})();

if (typeof gsap !== 'undefined') {
  gsap.from('.cta-card', {
    scrollTrigger: {
      trigger: '.cta-banner',
      start: 'top 82%',
    },
    opacity: 0,
    y: 40,
    duration: 0.85,
    ease: 'power3.out'
  });
}

console.log('%c 🌿 Lawnflow Studio', 'color:#88EE94;font-size:20px;font-weight:bold;');
console.log('%c Premium Lawn & Landscape Design', 'color:#30DACA;font-size:14px;');

/* ═════════════════════════════════════════════════════════════════
   LAWNFLOW STUDIO — INTERACTIVE & ANIMATED AI BOT ASSISTANT
   ═════════════════════════════════════════════════════════════════ */
function initLawnflowBot() {
  const BOT_SECURITY_TOKEN = 'lawnflow_sec_99a8b7c6d5';
  // Deployed Google Apps Script Web App URL
  let GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwwGRwf9htVPdKpnIb_q-cTP8cikzi2B3-M4Su_t1pr2XYqseITD8KEHLS5HFjqS0awYw/exec';

  const wrapper = document.getElementById('lawnflowBotWrapper');
  const launcher = document.getElementById('lawnflowBotLauncher');
  const windowEl = document.getElementById('lawnflowBotWindow');
  const teaser = document.getElementById('lawnflowBotTeaser');
  const teaserClose = document.getElementById('botTeaserClose');
  const badge = document.getElementById('botLauncherBadge');
  const closeBtn = document.getElementById('botCloseBtn');
  const backHomeBtn = document.getElementById('botBackHomeBtn');
  const heroEl = document.getElementById('lawnflowBotHero');
  const messagesEl = document.getElementById('lawnflowBotMessages');
  const quickChipsEl = document.getElementById('lawnflowBotQuickChips');
  const form = document.getElementById('lawnflowBotForm');
  const textInput = document.getElementById('botTextInput');
  const sendBtn = document.getElementById('botSendBtn');
  const attachBtn = document.getElementById('botAttachBtn');
  const fileInput = document.getElementById('botFileInput');
  const previewWrap = document.getElementById('botAttachmentPreview');
  const previewImg = document.getElementById('botPreviewImg');
  const previewName = document.getElementById('botAttachmentName');
  const previewRemove = document.getElementById('botAttachmentRemove');

  // Quick Reply Buttons (The 4 pills in the middle)
  const pillPricing = document.getElementById('botPillPricing');
  const pillStartLogo = document.getElementById('botPillStartLogo');
  const pillMessenger = document.getElementById('botPillMessenger');
  const pillWhatsApp = document.getElementById('botPillWhatsApp');
  const pillChatSocial = document.getElementById('botPillChatSocial');

  if (!wrapper || !launcher || !windowEl) return;

  // Bot State
  let isOpen = false;
  let isTyping = false;
  let attachedFile = null;
  let attachedDataUrl = null;
  let currentView = 'hero'; // 'hero' | 'chat'

  // Lead Collection State Machine
  // 0: Greeting & Ask Email
  // 1: Ask Business Name
  // 2: Ask Design Details
  // 3: Ask Package
  // 4: Completed
  let leadState = {
    step: 0,
    email: '',
    businessName: '',
    details: '',
    package: '',
    hasAttachment: false
  };

  // ─── Sound Feedback (Web Audio API - Subtle micro-clicks) ───
  function playSoftChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      // Audio not permitted or supported
    }
  }

  // ─── Screen View Switching ───
  function showHeroView() {
    currentView = 'hero';
    if (heroEl) heroEl.style.display = 'flex';
    if (messagesEl) messagesEl.style.display = 'none';
    if (quickChipsEl) quickChipsEl.style.display = 'none';
    if (backHomeBtn) backHomeBtn.style.visibility = 'hidden';
  }

  function showChatView() {
    currentView = 'chat';
    if (heroEl) heroEl.style.display = 'none';
    if (messagesEl) messagesEl.style.display = 'flex';
    if (quickChipsEl) quickChipsEl.style.display = 'flex';
    if (backHomeBtn) backHomeBtn.style.visibility = 'visible';
    setTimeout(() => {
      if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
    }, 50);
  }

  if (backHomeBtn) {
    backHomeBtn.addEventListener('click', showHeroView);
  }

  // ─── Knowledge Base & FAQ Matching ───
  // Lawn Care & Landscaping Web Design focus:
  // - High-converting website systems, local SEO, fast quote forms, mobile speed
  // - Packages: Starter ($150), Standard ($250), Premium ($500)
  // - Free Custom Homepage Demo before commitment (zero upfront cost)
  // - 100% Money-Back Guarantee
  // - 5-7 Business Days delivery timeline
  const KNOWLEDGE_BASE = [
    {
      keywords: ['delivery', 'fast', 'how long', 'turnaround', 'time', 'when', 'speed', 'days', 'hours', 'timeline'],
      answer: "Fast, hassle-free delivery! Basic / Starter takes 3 days, Standard takes 7 days, and Premium takes 7 days. 🚀 Plus, a Free Custom Demo is available on every package!"
    },
    {
      keywords: ['revision', 'revisions', 'change', 'changes', 'edit', 'modify', 'unlimited', 'guarantee', 'money back'],
      answer: "Every website build includes our 100% Money-Back Guarantee! ✅ We make revisions and adjust layouts until you are completely thrilled with your site and quote forms before launch."
    },
    {
      keywords: ['free demo', 'demo', 'preview', 'sample', 'upfront', 'try before buy'],
      answer: "Yes! We build a 100% Free Custom Homepage Demo with your business name, branding, and services before you pay anything. Zero upfront cost and zero obligation! 🌱"
    },
    {
      keywords: ['price', 'pricing', 'cost', 'how much', 'rates', 'packages', 'package'],
      answer: "🎆 New Year Offer (Dec 27–31) — 88% OFF All Packages:\n\n• Basic / Starter ($18, reg. $150 — 3 Days Delivery): High-converting 1-page landing site.\n• Standard Growth ($30, reg. $250 — 7 Days Delivery): Complete 5-page site, local SEO, click-to-call, quote funnel.\n• Premium Pro ($60, reg. $500 — 7 Days Delivery): Full custom site, booking/payment setup, live chat, local SEO.\n\nFree Custom Demo available on all packages!"
    },
    {
      keywords: ['seo', 'gbp', 'google business', 'maps', 'rank', 'near me', 'local search', 'google'],
      answer: "Every website we engineer is built specifically for Local Lawn Care SEO and Google Business Profile ranking signals! 📈 We structure your headings, schema markup, and service pages to help you rank at the top when local homeowners search for mowing and landscaping near them."
    },
    {
      keywords: ['hosting', 'domain', 'tech', 'maintenance', 'support', 'update', 'updates'],
      answer: "You own 100% of your domain and website! We take care of all the tech, responsive design, speed optimization, and forms so you can stay focused on running your crews and serving customers. 🛠️"
    },
    {
      keywords: ['portfolio', 'work', 'projects', 'examples', 'clients', 'experience', 'past work'],
      answer: "We specialize exclusively in lawn care and landscaping websites! Check out our featured builds above: Executive Lawn Care, GreenArtisans, Greenly Lawn Care, and J&B Lawn Services to see our conversion-focused designs in action. 🌱"
    },
    {
      keywords: ['services', 'what do you do', 'offer', 'included', 'features'],
      answer: "We build complete lead-generation systems for lawn & landscape companies: custom mobile-first website design, fast online quote forms, click-to-call buttons, local SEO structure, and ongoing tech support! 🌱"
    },
    {
      keywords: ['messenger', 'facebook', 'fb', 'meta', 'm.me', 'page'],
      answer: "You can message our team directly on Facebook Messenger anytime! 💬 Tap the Messenger button below to chat with our lead designer:"
    },
    {
      keywords: ['whatsapp', 'call', 'talk', 'human', 'designer', 'phone number'],
      answer: "You can reach our team directly on WhatsApp anytime at +880 1355-2464-14 or chat on Facebook Messenger! 💬 We are always happy to chat and answer your questions."
    }
  ];

  function matchFaq(text) {
    const clean = text.toLowerCase();
    for (const item of KNOWLEDGE_BASE) {
      if (item.keywords.some(k => clean.includes(k))) {
        return item.answer;
      }
    }
    return null;
  }

  // ─── Format Time ───
  function getCurrentTimeStr() {
    const d = new Date();
    let h = d.getHours();
    let m = d.getMinutes();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12;
    m = m < 10 ? '0' + m : m;
    return `${h}:${m} ${ampm}`;
  }

  // ─── Append Message ───
  function appendMessage({ text, sender = 'bot', attachmentUrl = null, packageCards = false, successCard = false, socialHandoff = false }) {
    const row = document.createElement('div');
    row.className = `bot-msg-row bot-msg-row--${sender}`;

    const timeStr = getCurrentTimeStr();

    if (sender === 'bot') {
      const avatar = document.createElement('div');
      avatar.className = 'bot-msg-avatar';
      avatar.innerHTML = '<div class="bot-msg-avatar-eyes"><span></span><span></span></div>';
      row.appendChild(avatar);
    }

    const wrap = document.createElement('div');
    wrap.className = 'bot-msg-bubble-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'bot-msg-bubble';

    // Format newlines into paragraphs or line breaks safely
    const formattedText = text
      .split('\n\n')
      .map(p => `<p style="margin: 0 0 6px 0;">${p.replace(/\n/g, '<br/>')}</p>`)
      .join('');
    bubble.innerHTML = formattedText;

    if (attachmentUrl) {
      const img = document.createElement('img');
      img.src = attachmentUrl;
      img.className = 'bot-msg-attachment-thumb';
      img.alt = 'Uploaded reference screenshot or logo';
      bubble.appendChild(img);
    }

    // Add interactive package cards if requested
    if (packageCards) {
      const pkgGrid = document.createElement('div');
      pkgGrid.className = 'bot-package-cards-grid';

      const packages = [
        {
          id: 'starter',
          name: 'Basic / Starter (3 Days)',
          price: '$18 (88% Off)',
          desc: 'High-converting 1-page site, fast quote form, mobile optimized. Reg. $150.'
        },
        {
          id: 'standard',
          name: 'Standard Growth (7 Days)',
          price: '$30 (88% Off)',
          desc: 'Complete 5-page website, local SEO, click-to-call, quote funnel. Reg. $250.',
          popular: true
        },
        {
          id: 'premium',
          name: 'Premium Complete Pro (7 Days)',
          price: '$60 (88% Off)',
          desc: 'Full custom site, booking/payment setup, live chat, local SEO. Reg. $500.'
        }
      ];

      packages.forEach(pkg => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `bot-pkg-card ${pkg.popular ? 'bot-pkg-card--popular' : ''}`;
        card.innerHTML = `
          <div class="bot-pkg-header">
            <span class="bot-pkg-name">
              ${pkg.name}
              ${pkg.popular ? '<span class="bot-pkg-popular-tag">Most Popular</span>' : ''}
            </span>
            <span class="bot-pkg-price">${pkg.price}</span>
          </div>
          <p class="bot-pkg-desc">${pkg.desc}</p>
          <span class="bot-pkg-action">Select this package →</span>
        `;
        card.addEventListener('click', () => {
          handleUserResponse(pkg.name + ' (' + pkg.price + ')');
        });
        pkgGrid.appendChild(card);
      });

      bubble.appendChild(pkgGrid);
    }

    // Add Direct Social Chat Handoff buttons
    if (socialHandoff) {
      const socialWrap = document.createElement('div');
      socialWrap.style.cssText = 'display:flex; flex-direction:column; gap:8px; margin-top:10px; width:100%;';
      socialWrap.innerHTML = `
        <a href="https://m.me/lawnflowstudio"
           target="_blank" rel="noopener noreferrer" class="bot-success-wa-btn" style="background:#0084FF; text-decoration:none;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.43 3.16 7.17.16.14.26.35.26.57l-.06 1.78c-.03.78.8 1.3 1.48.91l1.97-1.14c.18-.1.39-.14.6-.1 1.05.29 2.18.45 3.35.45 5.64 0 10-4.13 10-9.7S18.36 2 12 2zm1.09 13.06l-2.55-2.72-4.98 2.72c-.55.3-1.18-.31-.88-.87l2.67-4.99 2.55 2.72 4.98-2.72c.55-.3 1.18.31.88.87l-2.67 4.99z"/>
          </svg>
          <span>⚡ Chat on Facebook Messenger ➔</span>
        </a>
        <a href="https://wa.me/8801355246414?text=Hi%20Lawnflow%20Studio!%20I'm%20interested%20in%20a%20custom%20lawn%20care%20website%20demo"
           target="_blank" rel="noopener noreferrer" class="bot-success-wa-btn" style="background:#25D366; text-decoration:none;">
          <span>💬 Open WhatsApp Chat (+880 1355-2464-14) ➔</span>
        </a>
      `;
      bubble.appendChild(socialWrap);
    }

    // Add Success Card with Google Sheets confirmation & WhatsApp/Messenger buttons
    if (successCard) {
      const sCard = document.createElement('div');
      sCard.className = 'bot-success-card';
      sCard.innerHTML = `
        <div class="bot-success-title">
          <span>✓ Free Demo Request Saved</span>
        </div>
        <p style="margin: 0; font-size: 0.78rem; color: #166534; line-height: 1.4;">
          Your details are recorded! Our lead designer is preparing your custom homepage demo and will email your preview link shortly.
        </p>
        <a href="https://m.me/lawnflowstudio"
           target="_blank" rel="noopener noreferrer" class="bot-success-wa-btn" style="background:#0084FF; text-decoration:none; margin-top:6px;">
          <span>⚡ Chat on Facebook Messenger ➔</span>
        </a>
        <a href="https://wa.me/8801355246414?text=Hi%20Lawnflow%20Studio!%20I%20just%20submitted%20my%20lawn%20care%20website%20demo%20request%20for%20${encodeURIComponent(leadState.businessName || 'my business')}"
           target="_blank" rel="noopener noreferrer" class="bot-success-wa-btn" style="background:#25D366; text-decoration:none; margin-top:6px;">
          <span>💬 Chat with Us on WhatsApp ➔</span>
        </a>
      `;
      bubble.appendChild(sCard);
    }

    const time = document.createElement('span');
    time.className = 'bot-msg-time';
    time.textContent = timeStr;

    wrap.appendChild(bubble);
    wrap.appendChild(time);
    row.appendChild(wrap);

    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    if (typeof gsap !== 'undefined') {
      gsap.from(row, {
        opacity: 0,
        y: 12,
        scale: 0.96,
        duration: 0.35,
        ease: 'power2.out'
      });
    }

    playSoftChime();
  }

  // ─── Typing Indicator Simulation ───
  function showTypingIndicator() {
    isTyping = true;
    const row = document.createElement('div');
    row.className = 'bot-msg-row bot-msg-row--bot';
    row.id = 'botTypingRow';

    const avatar = document.createElement('div');
    avatar.className = 'bot-msg-avatar';
    avatar.innerHTML = '<div class="bot-msg-avatar-eyes"><span></span><span></span></div>';
    row.appendChild(avatar);

    const dots = document.createElement('div');
    dots.className = 'bot-typing-dots';
    dots.innerHTML = '<span></span><span></span><span></span>';
    row.appendChild(dots);

    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTypingIndicator() {
    isTyping = false;
    const typing = document.getElementById('botTypingRow');
    if (typing) {
      if (typeof typing.remove === 'function') {
        typing.remove();
      } else if (typing.parentNode) {
        typing.parentNode.removeChild(typing);
      }
    }
  }

  function botReply(msgData, delay = 500) {
    showTypingIndicator();
    setTimeout(() => {
      hideTypingIndicator();
      appendMessage({ sender: 'bot', ...msgData });
    }, delay);
  }

  // ─── Quick Suggestion Chips ───
  function renderQuickChips(chips) {
    quickChipsEl.innerHTML = '';
    if (!chips || chips.length === 0) return;

    chips.forEach(chip => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bot-chip';
      btn.innerHTML = chip.label;
      btn.addEventListener('click', () => {
        if (chip.action) {
          chip.action();
        } else if (chip.text) {
          handleUserResponse(chip.text);
        }
      });
      quickChipsEl.appendChild(btn);
    });
  }

  function getChipsForCurrentStep() {
    if (leadState.step === 0) {
      return [
        { label: '🚀 Free Homepage Demo', text: 'How does the free custom homepage demo work?' },
        { label: '📦 See Website Packages', text: 'What are your website packages and pricing?' },
        { label: '⚡ 3-7 Days Delivery', text: 'How fast is turnaround for a full website?' },
        { label: '📈 Local Lawn Care SEO', text: 'How do you optimize for local lawn care SEO?' },
        { label: '💬 WhatsApp Support', text: 'Can I chat with you on WhatsApp?' }
      ];
    } else if (leadState.step === 1) {
      return [
        { label: '⚡ Delivery Time', text: 'How long does a custom website take?' },
        { label: '🛡️ Money-Back Guarantee', text: 'What is your money-back guarantee?' }
      ];
    } else if (leadState.step === 2) {
      return [
        { label: '🌱 Mowing & Landscaping', text: 'We offer weekly mowing, landscaping, and mulch installation.' },
        { label: '🪵 Hardscaping & Patios', text: 'We specialize in hardscaping, pavers, and retaining walls.' },
        { label: '🔄 Redesign Existing Site', text: 'We have an existing website that needs a modern redesign.' },
        { label: '🚀 Brand New Business', text: 'Brand new lawn care business, need a lead-gen website.' }
      ];
    } else if (leadState.step === 3) {
      return [
        { label: 'Basic ($18 • 3 Days)', text: 'Basic / Starter Landing Page ($18 — 3 Days)' },
        { label: 'Standard ($30 • 7 Days)', text: 'Standard Growth Website ($30 — 7 Days)' },
        { label: 'Premium ($60 • 7 Days)', text: 'Premium Complete Pro ($60 — 7 Days)' },
        { label: '🚀 Free Demo First', text: 'I want a Free Homepage Demo first' }
      ];
    }
    return [
      { label: '🌱 New Website Request', action: () => { resetChat(); showChatView(); } },
      { label: '⚡ FB Messenger', text: 'Can I chat on Facebook Messenger?' },
      { label: '💬 WhatsApp Support', text: 'Can I WhatsApp you?' }
    ];
  }

  // ─── Instant Sync to Google Sheets Database & Email Dispatch ───
  async function syncLeadToGoogleSheets(data) {
    // 1. Always store locally in browser so NO lead is EVER lost
    try {
      const existing = JSON.parse(localStorage.getItem('lawnflow_bot_leads') || '[]');
      existing.unshift(data);
      localStorage.setItem('lawnflow_bot_leads', JSON.stringify(existing));
      console.log('🌱 [Lawnflow Bot] Lead saved to local database:', data);
    } catch (err) {
      console.error('LocalStorage write error:', err);
    }

    // 2. Instant notification to lawnflowstudio@gmail.com via FormSubmit
    try {
      fetch('https://formsubmit.co/ajax/lawnflowstudio@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `🚀 New Website Demo Request: ${data.businessName || 'Lawn Care Pro'}`,
          business_name: data.businessName || 'N/A',
          email: data.email || 'N/A',
          package: data.package || 'Standard ($30)',
          project_brief: data.details || 'N/A',
          source: 'Lawnflow AI Bot Assistant'
        })
      }).catch(err => console.warn('Bot FormSubmit background note:', err));
    } catch (e) {
      console.warn('Bot email push note:', e);
    }

    // 3. Dispatch to Google Sheets & Gmail Alert (Secured API)
    try {
      const customerData = {
        token: BOT_SECURITY_TOKEN,
        timestamp: data.timestamp || new Date().toLocaleString('en-US', { timeZoneName: 'short' }),
        email: data.email || 'N/A',
        business_name: data.businessName || data.business_name || 'N/A',
        businessName: data.businessName || data.business_name || 'N/A',
        details: data.details || 'N/A',
        short_details: data.details || 'N/A',
        package: data.package || 'Standard Growth Website ($30 — 7 Days)',
        source: 'Website AI Bot Assistant',
        contact_source: 'Website AI Bot Assistant'
      };

      if (GOOGLE_SHEETS_WEBHOOK_URL && !GOOGLE_SHEETS_WEBHOOK_URL.includes('placeholder')) {
        fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(customerData)
        })
        .then(() => console.log('✅ [Lawnflow Bot] Lead synced securely.'))
        .catch(err => console.error('Bot Google Sheets sync error:', err));
      }
    } catch (e) {
      console.warn('Google Sheets background push note:', e);
    }
  }

  // ─── Main Conversational Engine (Strict Step-by-Step) ───
  function handleUserResponse(userText) {
    if (!userText || isTyping) return;

    // Ensure we are viewing the chat screen
    showChatView();

    // Display user's message
    appendMessage({
      text: userText,
      sender: 'user',
      attachmentUrl: attachedDataUrl
    });

    const userMessageClean = userText.trim();
    const hadAttachment = !!attachedDataUrl;

    // Clear attachment state
    clearAttachment();

    // Check if user is asking a FAQ or knowledge question first
    const faqAnswer = matchFaq(userMessageClean);

    // Step 0: Greeting & Email
    if (leadState.step === 0) {
      // Check if it's an email address
      const emailMatch = userMessageClean.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

      if (emailMatch) {
        leadState.email = emailMatch[0];
        leadState.step = 1;

        botReply({
          text: `Great to have you! What is the exact name of your lawn care or landscape business (and your city/state)?`
        });
        renderQuickChips(getChipsForCurrentStep());
        return;
      }

      // If user asked an FAQ, answer it and gently ask for email again
      if (faqAnswer) {
        const isSocial = /messenger|facebook|fb|whatsapp|phone|human|designer|call/i.test(userMessageClean);
        botReply({
          text: `${faqAnswer}\n\nTo get your Free Custom Homepage Demo started, what is your best email address? 🌱`,
          socialHandoff: isSocial
        });
        return;
      }

      // If text doesn't look like an email
      botReply({
        text: `Thanks for reaching out! To get your Free Custom Homepage Demo started (zero upfront cost), what is your best email address? 🌱`
      });
      return;
    }

    // Step 1: Business Name & Location
    if (leadState.step === 1) {
      if (faqAnswer && userMessageClean.length > 25 && userMessageClean.includes('?')) {
        botReply({
          text: `${faqAnswer}\n\nWhat is the exact name of your lawn care or landscape business?`
        });
        return;
      }

      leadState.businessName = userMessageClean;
      leadState.step = 2;

      botReply({
        text: `Awesome to meet you! Tell me briefly about the services you offer (e.g. mowing, landscaping, hardscaping, cleanup). If you have an existing website or reference links, feel free to include them too!`
      });
      renderQuickChips(getChipsForCurrentStep());
      return;
    }

    // Step 2: Services / Brief / References
    if (leadState.step === 2) {
      leadState.details = userMessageClean;
      if (hadAttachment) {
        leadState.hasAttachment = true;
        leadState.details += ' [Attached reference / logo image]';
      }
      leadState.step = 3;

      botReply({
        text: `Got it! Which website package fits your business best?\n\n` +
              `🎆 New Year Offer (Dec 27–31) — 88% OFF:\n\n` +
              `• Basic / Starter ($18, reg. $150 • 3 Days): High-converting 1-page site.\n\n` +
              `• Standard Growth ($30, reg. $250 • 7 Days — Most Popular): Complete 5-page site, local SEO, quote funnel.\n\n` +
              `• Premium Complete Pro ($60, reg. $500 • 7 Days): Full custom site, booking/payment setup, live chat.\n\n` +
              `(Or select 'Free Demo First' and we'll build your homepage preview before you decide!)`,
        packageCards: true
      });
      renderQuickChips(getChipsForCurrentStep());
      return;
    }

    // Step 3: Package Selection
    if (leadState.step === 3) {
      let chosen = 'Standard Growth Website ($30 — 7 Days)';
      const lower = userMessageClean.toLowerCase();
      if (lower.includes('starter') || lower.includes('basic') || lower.includes('18') || lower.includes('150')) {
        chosen = 'Basic / Starter Landing Page ($18 — 3 Days)';
      } else if (lower.includes('premium') || lower.includes('60') || lower.includes('500')) {
        chosen = 'Premium Complete Pro ($60 — 7 Days)';
      } else if (lower.includes('demo') || lower.includes('free')) {
        chosen = 'Free Custom Homepage Demo ($0 upfront)';
      } else if (lower.includes('standard') || lower.includes('30') || lower.includes('250')) {
        chosen = 'Standard Growth Website ($30 — 7 Days)';
      } else {
        chosen = userMessageClean;
      }

      leadState.package = chosen;
      leadState.step = 4;
      leadState.timestamp = new Date().toLocaleString('en-US', { timeZoneName: 'short' });

      // Trigger Database Save to Google Sheets + FormSubmit Email
      syncLeadToGoogleSheets(leadState);

      // Step 4 - Handoff & Confirmation
      botReply({
        text: `Perfect! I've sent all your project details to our lead web designer. We will build your free custom homepage preview and email it directly to ${leadState.email}. You can also chat with us right now on Facebook Messenger or WhatsApp!`,
        successCard: true
      });
      renderQuickChips(getChipsForCurrentStep());
      return;
    }

    // Step 4+: Already completed, answer questions or direct to WhatsApp/Messenger
    if (faqAnswer) {
      const isSocial = /messenger|facebook|fb|whatsapp|phone|human|designer|call/i.test(userMessageClean);
      botReply({ text: faqAnswer, socialHandoff: isSocial });
    } else {
      botReply({
        text: `Thank you! Our lead web designer has your project info. You can message us anytime directly on Facebook Messenger or WhatsApp at +880 1355-2464-14! 💬`,
        socialHandoff: true
      });
    }
  }

  // ─── Attachments Handling ───
  if (attachBtn && fileInput) {
    attachBtn.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      attachedFile = file;
      previewName.textContent = file.name;

      const reader = new FileReader();
      reader.onload = (evt) => {
        attachedDataUrl = evt.target.result;
        previewImg.src = attachedDataUrl;
        previewWrap.style.display = 'flex';
        textInput.focus();
      };
      reader.readAsDataURL(file);
    });
  }

  function clearAttachment() {
    attachedFile = null;
    attachedDataUrl = null;
    if (fileInput) fileInput.value = '';
    if (previewWrap) previewWrap.style.display = 'none';
  }

  if (previewRemove) {
    previewRemove.addEventListener('click', clearAttachment);
  }

  // ─── Form Submission (Bottom Input Box) ───
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = textInput.value.trim();
      if (!val && !attachedDataUrl) return;

      const messageToSend = val || (attachedDataUrl ? 'Attached reference image / logo for review 📎' : '');
      textInput.value = '';
      handleUserResponse(messageToSend);
    });
  }

  // ─── Quick Reply Pill Event Listeners (The 3 pills in the middle) ───
  // Button 1 (Left): 📦 See Pricing Packages
  if (pillPricing) {
    pillPricing.addEventListener('click', () => {
      showChatView();
      if (messagesEl.children.length === 0) {
        botReply({
          text: `🎆 New Year Offer (Dec 27–31) — 88% OFF All Packages:\n\n` +
                `• Basic / Starter ($18, reg. $150 • 3 Days Delivery): High-converting 1-page site, fast quote form.\n` +
                `• Standard Growth ($30, reg. $250 • 7 Days Delivery — Most Popular): Complete 5-page site, local SEO, quote funnel.\n` +
                `• Premium Complete Pro ($60, reg. $500 • 7 Days Delivery): Full custom site, booking/payment setup, live chat.\n\n` +
                `Free Custom Demo available on all packages — simple and hassle-free!`,
          packageCards: true
        }, 200);
        renderQuickChips(getChipsForCurrentStep());
      } else {
        handleUserResponse('What are your website packages and pricing?');
      }
    });
  }

  // Button 2 (Right): 🚀 Get Free Website Demo
  if (pillStartLogo) {
    pillStartLogo.addEventListener('click', () => {
      showChatView();
      leadState.step = 0;
      botReply({
        text: `Let's build a high-converting website for your lawn care business! 🚀 We'll design a 100% Free Custom Homepage Demo first with zero upfront cost.\n\nTo reserve your free demo, what is your best email address?`
      }, 200);
      renderQuickChips(getChipsForCurrentStep());
    });
  }

  // Button 3 (Bottom Left): ⚡ FB Messenger
  if (pillMessenger) {
    pillMessenger.addEventListener('click', () => {
      showChatView();
      botReply({
        text: `Opening Facebook Messenger! You can chat directly with our lead designer at m.me/lawnflowstudio, or keep chatting with our AI assistant right here:`,
        socialHandoff: true
      }, 250);
      renderQuickChips(getChipsForCurrentStep());
    });
  }

  // Button 4 (Bottom Right): 💬 WhatsApp
  if (pillWhatsApp) {
    pillWhatsApp.addEventListener('click', () => {
      showChatView();
      botReply({
        text: `Opening WhatsApp (+880 1355-2464-14)! You can chat directly with our lead designer or leave your project details here:`,
        socialHandoff: true
      }, 250);
      renderQuickChips(getChipsForCurrentStep());
    });
  }

  // Legacy fallback if present
  if (pillChatSocial) {
    pillChatSocial.addEventListener('click', () => {
      showChatView();
      botReply({
        text: `We are active right now! You can chat directly with our lead designer on Facebook Messenger or WhatsApp:`,
        socialHandoff: true
      }, 200);
      renderQuickChips([
        { label: '📦 See Website Packages', text: 'What are your website packages and pricing?' },
        { label: '🚀 Free Homepage Demo', text: 'How does the free custom homepage demo work?' }
      ]);
    });
  }

  // ─── Start / Reset Conversation ───
  function resetChat() {
    leadState = {
      step: 0,
      email: '',
      businessName: '',
      details: '',
      package: '',
      hasAttachment: false
    };
    clearAttachment();
    messagesEl.innerHTML = '';
    quickChipsEl.innerHTML = '';
    showHeroView();
  }

  // ─── Open / Close Bot UI ───
  function openBot() {
    isOpen = true;
    wrapper.classList.add('bot--open');
    windowEl.style.display = 'flex';
    windowEl.setAttribute('aria-hidden', 'false');
    if (badge) badge.style.display = 'none';
    if (teaser) {
      teaser.style.opacity = '0';
      teaser.style.visibility = 'hidden';
      teaser.style.pointerEvents = 'none';
    }

    if (currentView === 'hero') {
      showHeroView();
    } else {
      showChatView();
    }

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(windowEl, 
        { opacity: 0, y: 30, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.5)' }
      );
    }

    setTimeout(() => {
      if (textInput && typeof textInput.focus === 'function') textInput.focus();
    }, 250);
  }

  function closeBot() {
    isOpen = false;
    wrapper.classList.remove('bot--open');
    windowEl.setAttribute('aria-hidden', 'true');
    if (typeof gsap !== 'undefined') {
      gsap.to(windowEl, {
        opacity: 0,
        y: 20,
        scale: 0.94,
        duration: 0.22,
        ease: 'power2.in',
        onComplete: () => {
          if (!isOpen) {
            windowEl.style.display = 'none';
          }
        }
      });
    } else {
      windowEl.style.display = 'none';
    }
  }

  function toggleBot() {
    if (isOpen) {
      closeBot();
    } else {
      openBot();
    }
  }

  launcher.addEventListener('click', toggleBot);
  if (closeBtn) closeBtn.addEventListener('click', closeBot);

  // Teaser bubble interaction
  if (teaser) {
    teaser.addEventListener('click', (e) => {
      if (e.target.closest('#botTeaserClose')) return;
      openBot();
    });
  }

  if (teaserClose) {
    teaserClose.addEventListener('click', (e) => {
      e.stopPropagation();
      teaser.style.display = 'none';
    });
  }

  // Auto-show teaser after 2.5 seconds to greet visitors gracefully
  setTimeout(() => {
    if (!isOpen && teaser) {
      teaser.style.opacity = '1';
      teaser.style.visibility = 'visible';
      if (typeof gsap !== 'undefined') {
        gsap.from(teaser, {
          y: 20,
          scale: 0.9,
          opacity: 0,
          duration: 0.6,
          ease: 'back.out(1.6)'
        });
      }
    }
  }, 2500);

  // Expose global controller
  window.LawnflowBot = {
    open: openBot,
    close: closeBot,
    toggle: toggleBot,
    reset: resetChat,
    showHero: showHeroView,
    showChat: showChatView,
    getState: () => leadState
  };
}

/* ═══ GLOBAL BUTTON CLICK ANIMATIONS (TACTILE GSAP FEEDBACK) ═══ */
function initButtonClickAnimations() {
  const buttonSelectors = [
    '.btn',
    '.project-demo-card__btn',
    '.projects-side-arrow',
    '.demo-submit-btn',
    '.reviews-ctrl-btn',
    '.cta-notch-btn',
    '.cta-circle-btn',
    '.bot-pill-btn',
    '.bot-send-arrow-btn',
    '.bot-capsule-attach-btn',
    '.nav__cta'
  ];

  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest(buttonSelectors.join(','));
    if (!btn) return;

    if (typeof gsap !== 'undefined') {
      const isSideArrow = btn.classList.contains('projects-side-arrow');
      if (isSideArrow) {
        gsap.to(btn, { scale: 0.88, duration: 0.1, ease: 'power2.out' });
        const svg = btn.querySelector('svg');
        if (svg) {
          const isPrev = btn.classList.contains('projects-side-arrow--prev');
          gsap.to(svg, { x: isPrev ? -4 : 4, duration: 0.1, ease: 'power2.out' });
        }
      } else {
        gsap.to(btn, { scale: 0.94, duration: 0.1, ease: 'power2.out' });
      }
    }
  });

  const resetButtons = () => {
    document.querySelectorAll(buttonSelectors.join(',')).forEach((btn) => {
      if (typeof gsap !== 'undefined') {
        gsap.to(btn, { scale: 1, duration: 0.25, ease: 'back.out(2)' });
        const svg = btn.querySelector('svg');
        if (svg) gsap.to(svg, { x: 0, duration: 0.2, ease: 'power2.out' });
      }
    });
  };

  document.addEventListener('pointerup', resetButtons);
  document.addEventListener('pointercancel', resetButtons);

  // Subtle ripple wave on click
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn, .demo-submit-btn, .project-demo-card__btn, .projects-side-arrow');
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'btn-click-ripple';
    const size = Math.max(rect.width, rect.height) * 1.5;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      top: ${y}px;
      left: ${x}px;
      border-radius: 50%;
      background: rgba(136, 238, 148, 0.4);
      pointer-events: none;
      transform: scale(0);
      z-index: 10;
    `;

    if (getComputedStyle(btn).position === 'static') {
      btn.style.position = 'relative';
    }
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);

    if (typeof gsap !== 'undefined') {
      gsap.to(ripple, {
        scale: 1,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        onComplete: () => ripple.remove()
      });
    } else {
      setTimeout(() => ripple.remove(), 500);
    }
  });
}

// Fail-safe initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initLawnflowBot();
    initButtonClickAnimations();
  });
} else {
  initLawnflowBot();
  initButtonClickAnimations();
}


