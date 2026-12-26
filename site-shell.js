(function () {
  const WISHLIST_KEY = 'lawnflow_wishlist_v1';
  const PROFILE_KEY = 'lawnflow_profile_v1';
  const OFFER_DEADLINE = new Date('2026-12-31T23:59:59').getTime();

  const SEARCH_ITEMS = [
    { title: 'Basic / Starter Landing Page — $18 (3 Days)', url: 'contact.html?action=Place+Order&package=Basic+%2F+Starter+Landing+Page+(%2418+%E2%80%94+3+Days)', tag: '88% Off' },
    { title: 'Standard Growth Website — $30 (7 Days)', url: 'contact.html?action=Place+Order&package=Standard+Growth+Website+(%2430+%E2%80%94+7+Days)', tag: 'Most Popular' },
    { title: 'Premium Pro Business Site — $60 (7 Days)', url: 'contact.html?action=Place+Order&package=Premium+Pro+Business+Site+(%2460+%E2%80%94+7+Days)', tag: '88% Off' },
    { title: 'Problems Lawn Care Websites Face', url: 'problems.html', tag: 'Page' },
    { title: 'Our Solution & Delivery Process', url: 'solution.html', tag: 'Page' },
    { title: 'Executive Lawn Care Case Study', url: 'project-executive-lawn-care.html', tag: 'Project' },
    { title: 'GreenArtisans Luxury Landscaping', url: 'project-greenartisans.html', tag: 'Project' },
    { title: 'Greenly Lawn Care Website', url: 'project-greenly-lawn-care.html', tag: 'Project' },
    { title: 'J&B Lawn Services Funnel', url: 'project-jb-lawn-services.html', tag: 'Project' },
    { title: 'Garden Paradise Landscaping', url: 'project-garden-paradise.html', tag: 'Project' },
    { title: 'Evergreen Landscaping Store', url: 'project-evergreen-landscaping.html', tag: 'Project' },
    { title: 'TJH Outdoor LLC Website', url: 'project-tjh-outdoor.html', tag: 'Project' },
    { title: 'Book Free Custom Demo / Place Order', url: 'contact.html', tag: 'Contact' },
  ];

  const NAV_LINKS = [
    { label: 'Home', href: 'index.html', key: 'home', icon: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
    { label: 'Problems', href: 'problems.html', key: 'problems', icon: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>' },
    { label: 'Solution', href: 'solution.html', key: 'solution', icon: '<path d="M12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.6 5.8 21 7 14 2 9.3 9 8.5z"/>' },
    { label: 'Projects', href: 'projects.html', key: 'projects', icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/>' },
    { label: 'Reviews', href: 'reviews.html', key: 'reviews', badge: 'Soon', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
    { label: 'Contact', href: 'contact.html', key: 'contact', icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>' },
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCurrentPageKey() {
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html') return 'home';
    if (file === 'problems.html') return 'problems';
    if (file === 'solution.html') return 'solution';
    if (file === 'projects.html' || file.startsWith('project-')) return 'projects';
    if (file === 'reviews.html') return 'reviews';
    if (file === 'contact.html') return 'contact';
    return 'home';
  }

  function getWishlist() {
    try {
      const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWishlist(list) {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    } catch {}
    syncWishlistUI();
  }

  function getProfile() {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function saveProfile(profile) {
    try {
      if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      else localStorage.removeItem(PROFILE_KEY);
    } catch {}
    syncProfileUI();
  }

  function buildHeaderMarkup(activeKey) {
    const navItemsHtml = NAV_LINKS.map((item) => {
      const isActive = item.key === activeKey;
      return `
        <li>
          <a href="${item.href}" class="lf-nav-link ${isActive ? 'is-active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
            <svg class="lf-nav-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
            <span>${item.label}</span>
            ${item.badge ? `<span class="lf-nav-badge">${item.badge}</span>` : ''}
          </a>
        </li>
      `;
    }).join('');

    return `
      <div class="lf-countdown-bar" role="region" aria-label="New Year Special Offer">
        <div class="lf-countdown-bar__inner">
          <span class="lf-countdown-pill">NEW YEAR OFFER</span>
          <span class="lf-countdown-text"><strong>88% OFF</strong> All Packages (Dec 27–31) &bull; Free Custom Demo Available</span>
          <div class="lf-countdown-timer" id="lfCountdownTimer" aria-live="off">
            <span class="lf-cd-unit"><b id="lfCdDays">00</b><small>d</small></span>
            <span class="lf-cd-sep">:</span>
            <span class="lf-cd-unit"><b id="lfCdHours">00</b><small>h</small></span>
            <span class="lf-cd-sep">:</span>
            <span class="lf-cd-unit"><b id="lfCdMins">00</b><small>m</small></span>
            <span class="lf-cd-sep">:</span>
            <span class="lf-cd-unit"><b id="lfCdSecs">00</b><small>s</small></span>
          </div>
          <a href="contact.html?action=Place+Order" class="lf-countdown-cta">Place Order &rarr;</a>
        </div>
      </div>

      <div class="lf-header-top">
        <div class="lf-header-top__inner">
          <button type="button" class="lf-mobile-menu-btn" id="lfOpenDrawerBtn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="lfMobileDrawer">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <a href="index.html" class="lf-logo" aria-label="Lawnflow Studio Home">
            <img src="assets/logo-black.webp" alt="Lawnflow Studio" width="160" height="43" decoding="async" />
          </a>

          <div class="lf-search-wrap" role="search">
            <svg class="lf-search-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="search" id="lfHeaderSearch" class="lf-search-input" placeholder="Search packages, projects..." autocomplete="off" aria-label="Search packages and projects" />
            <div class="lf-search-results" id="lfSearchResults" hidden></div>
          </div>

          <div class="lf-utility-actions">
            <span class="lf-currency-pill" title="Prices in USD">
              <span aria-hidden="true">🇺🇸</span>
              <span>USD</span>
            </span>

            <button type="button" class="lf-icon-action" id="lfWishlistBtn" aria-label="Open Wishlist" aria-controls="lfWishlistDrawer">
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span class="lf-badge-dot" id="lfWishlistCount" hidden>0</span>
            </button>

            <button type="button" class="lf-icon-action" id="lfProfileBtn" aria-label="Account Profile" aria-controls="lfAuthDialog">
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span class="lf-profile-status-dot" id="lfProfileDot" hidden></span>
            </button>

            <div class="lf-auth-buttons" id="lfAuthBtnGroup">
              <button type="button" class="lf-btn-login" id="lfLoginTrigger">Log In</button>
              <button type="button" class="lf-btn-signup" id="lfSignupTrigger">Sign Up</button>
            </div>
          </div>
        </div>
      </div>

      <nav class="lf-main-nav" aria-label="Primary">
        <ul class="lf-main-nav__list">
          ${navItemsHtml}
        </ul>
      </nav>
    `;
  }

  function buildDialogsAndMobileBar(activeKey) {
    const mobileBottomItems = NAV_LINKS.filter((l) => l.key !== 'reviews');
    const bottomLinksHtml = mobileBottomItems
      .map((item) => {
        const isActive = item.key === activeKey;
        return `
          <a href="${item.href}" class="lf-mbar-item ${isActive ? 'is-active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
            <span>${item.label}</span>
          </a>
        `;
      })
      .join('');

    const drawerLinksHtml = NAV_LINKS.map((item, idx) => {
      const isActive = item.key === activeKey;
      return `
        <li style="--i:${idx}">
          <a href="${item.href}" class="lf-drawer-link ${isActive ? 'is-active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
            <span>${item.label}</span>
            ${item.badge ? `<span class="lf-nav-badge">${item.badge}</span>` : ''}
          </a>
        </li>
      `;
    }).join('');

    const wrapper = document.createElement('div');
    wrapper.id = 'lfShellOverlays';
    wrapper.innerHTML = `
      <!-- Mobile Animated Navigation Drawer -->
      <dialog class="lf-drawer" id="lfMobileDrawer" aria-label="Mobile Navigation">
        <div class="lf-drawer__scroller">
          <nav class="lf-drawer__sheet" aria-label="Mobile menu">
            <div class="lf-drawer__head">
              <a href="index.html" class="lf-logo">
                <img src="assets/logo-black.webp" alt="Lawnflow Studio" width="140" height="38" />
              </a>
              <button type="button" class="lf-drawer__close" id="lfCloseDrawerBtn" aria-label="Close menu" autofocus>&times;</button>
            </div>
            <div class="lf-drawer__search">
              <input type="search" id="lfDrawerSearch" class="lf-search-input" placeholder="Search packages or projects..." aria-label="Mobile search" />
              <div class="lf-search-results" id="lfDrawerSearchResults" hidden></div>
            </div>
            <ul class="lf-drawer__links">
              ${drawerLinksHtml}
            </ul>
            <div class="lf-drawer__footer">
              <div class="lf-drawer__quick-row">
                <button type="button" class="lf-drawer-pill-btn" id="lfDrawerWishlistBtn">Wishlist (<span id="lfDrawerWishlistCount">0</span>)</button>
                <button type="button" class="lf-drawer-pill-btn" id="lfDrawerProfileBtn">My Profile</button>
              </div>
              <div class="lf-drawer__auth-row">
                <button type="button" class="lf-btn-login" id="lfDrawerLoginBtn">Log In</button>
                <button type="button" class="lf-btn-signup" id="lfDrawerSignupBtn">Sign Up</button>
              </div>
            </div>
          </nav>
        </div>
      </dialog>

      <!-- Wishlist Slide-Over Dialog -->
      <dialog class="lf-modal-dialog" id="lfWishlistDrawer" aria-label="Saved Wishlist">
        <div class="lf-modal-card">
          <div class="lf-modal-head">
            <h2>Saved Wishlist</h2>
            <button type="button" class="lf-modal-close" id="lfCloseWishlistBtn" aria-label="Close wishlist" autofocus>&times;</button>
          </div>
          <p class="lf-modal-sub">Save your favorite New Year 88% OFF package or project inspiration, then place your order anytime.</p>
          <div id="lfWishlistBody" class="lf-wishlist-list"></div>
          <div class="lf-modal-actions">
            <a href="contact.html?action=Place+Order" class="lf-btn-signup lf-full-btn">Place Order Now &rarr;</a>
          </div>
        </div>
      </dialog>

      <!-- Sign Up / Log In / Profile Dialog -->
      <dialog class="lf-modal-dialog" id="lfAuthDialog" aria-label="Account Access">
        <div class="lf-modal-card">
          <div class="lf-modal-head">
            <h2 id="lfAuthDialogTitle">Sign Up</h2>
            <button type="button" class="lf-modal-close" id="lfCloseAuthBtn" aria-label="Close account modal" autofocus>&times;</button>
          </div>

          <div class="lf-auth-tabs" role="tablist">
            <button type="button" class="lf-auth-tab is-active" data-auth-tab="signup">Sign Up</button>
            <button type="button" class="lf-auth-tab" data-auth-tab="login">Log In</button>
            <button type="button" class="lf-auth-tab" data-auth-tab="profile">Profile</button>
          </div>

          <form id="lfSignupForm" class="lf-auth-form">
            <label>Full Name *<input type="text" name="name" required placeholder="John Henderson" /></label>
            <label>Business Name *<input type="text" name="business" required placeholder="Henderson Lawn Care LLC" /></label>
            <label>Email Address *<input type="email" name="email" required placeholder="john@company.com" /></label>
            <label>Package Interest
              <select name="package">
                <option value="Basic / Starter Landing Page ($18 — 3 Days)">Basic / Starter — $18 (3 Days)</option>
                <option value="Standard Growth Website ($30 — 7 Days)" selected>Standard — $30 (7 Days)</option>
                <option value="Premium Pro Business Site ($60 — 7 Days)">Premium — $60 (7 Days)</option>
              </select>
            </label>
            <button type="submit" class="lf-btn-signup lf-full-btn">Create Free Account &amp; Continue &rarr;</button>
          </form>

          <form id="lfLoginForm" class="lf-auth-form" hidden>
            <label>Email Address *<input type="email" name="email" required placeholder="you@company.com" /></label>
            <label>Business Name (Optional)<input type="text" name="business" placeholder="Your Lawn Care Co." /></label>
            <button type="submit" class="lf-btn-signup lf-full-btn">Log In &rarr;</button>
          </form>

          <div id="lfProfilePanel" class="lf-profile-panel" hidden></div>
          <p id="lfAuthFeedback" class="lf-auth-feedback" hidden></p>
        </div>
      </dialog>

      <!-- Mobile Animated Bottom Bar -->
      <nav class="lf-mobile-bottom-bar" id="lfMobileBottomBar" aria-label="Mobile Quick Navigation">
        <div class="lf-mbar-track">
          <div class="lf-mbar-indicator" id="lfMbarIndicator" aria-hidden="true"></div>
          ${bottomLinksHtml}
        </div>
      </nav>
    `;
    document.body.appendChild(wrapper);
  }

  function startCountdown() {
    const dEl = document.getElementById('lfCdDays');
    const hEl = document.getElementById('lfCdHours');
    const mEl = document.getElementById('lfCdMins');
    const sEl = document.getElementById('lfCdSecs');
    if (!dEl || !hEl || !mEl || !sEl) return;

    function tickUnit(el, val) {
      const next = String(val).padStart(2, '0');
      if (el.textContent !== next) {
        el.textContent = next;
        el.classList.remove('is-ticking');
        void el.offsetWidth;
        el.classList.add('is-ticking');
      }
    }

    function update() {
      const diff = Math.max(0, OFFER_DEADLINE - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      tickUnit(dEl, days);
      tickUnit(hEl, hours);
      tickUnit(mEl, mins);
      tickUnit(sEl, secs);
    }

    update();
    setInterval(update, 1000);
  }

  function setupSearch(inputId, resultsId) {
    const input = document.getElementById(inputId);
    const box = document.getElementById(resultsId);
    if (!input || !box) return;

    function render(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        box.hidden = true;
        box.innerHTML = '';
        return;
      }
      const matches = SEARCH_ITEMS.filter((item) => item.title.toLowerCase().includes(q)).slice(0, 6);
      if (matches.length === 0) {
        box.innerHTML = '<div class="lf-search-empty">No matching packages or projects.</div>';
      } else {
        box.innerHTML = matches
          .map(
            (m) => `
            <a href="${m.url}" class="lf-search-item">
              <span>${escapeHtml(m.title)}</span>
              <span class="lf-search-tag">${escapeHtml(m.tag)}</span>
            </a>`
          )
          .join('');
      }
      box.hidden = false;
    }

    input.addEventListener('input', () => render(input.value));
    input.addEventListener('focus', () => {
      if (input.value.trim()) render(input.value);
    });
    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !box.contains(e.target)) {
        box.hidden = true;
      }
    });
  }

  function syncWishlistUI() {
    const list = getWishlist();
    const countEl = document.getElementById('lfWishlistCount');
    const drawerCountEl = document.getElementById('lfDrawerWishlistCount');
    const bodyEl = document.getElementById('lfWishlistBody');

    if (countEl) {
      countEl.textContent = String(list.length);
      countEl.hidden = list.length === 0;
    }
    if (drawerCountEl) {
      drawerCountEl.textContent = String(list.length);
    }

    document.querySelectorAll('[data-wishlist-id]').forEach((btn) => {
      const id = btn.getAttribute('data-wishlist-id');
      const saved = list.some((item) => item.id === id);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      const label = btn.querySelector('[data-wishlist-label]');
      if (label) label.textContent = saved ? 'Saved' : 'Save';
    });

    if (bodyEl) {
      if (list.length === 0) {
        bodyEl.innerHTML = '<p class="lf-wishlist-empty">Your wishlist is empty. Tap the heart icon on any package or project to save it here.</p>';
      } else {
        bodyEl.innerHTML = list
          .map(
            (item) => `
            <div class="lf-wishlist-row">
              <div>
                <strong>${escapeHtml(item.name)}</strong>
                <div class="lf-wishlist-meta">${escapeHtml(item.meta || 'New Year 88% OFF')}</div>
              </div>
              <div class="lf-wishlist-row-actions">
                <a href="${escapeHtml(item.url || 'contact.html?action=Place+Order')}" class="lf-mini-order-btn">Order</a>
                <button type="button" class="lf-mini-remove-btn" data-remove-wishlist="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">&times;</button>
              </div>
            </div>`
          )
          .join('');

        bodyEl.querySelectorAll('[data-remove-wishlist]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-remove-wishlist');
            saveWishlist(getWishlist().filter((x) => x.id !== id));
          });
        });
      }
    }
  }

  function syncProfileUI() {
    const profile = getProfile();
    const dot = document.getElementById('lfProfileDot');
    const panel = document.getElementById('lfProfilePanel');
    const loginBtn = document.getElementById('lfLoginTrigger');
    const signupBtn = document.getElementById('lfSignupTrigger');

    if (dot) dot.hidden = !profile;
    if (loginBtn && signupBtn) {
      if (profile) {
        loginBtn.textContent = profile.name ? profile.name.split(' ')[0] : 'Account';
        signupBtn.textContent = 'Place Order';
      } else {
        loginBtn.textContent = 'Log In';
        signupBtn.textContent = 'Sign Up';
      }
    }

    if (panel) {
      if (!profile) {
        panel.innerHTML = '<p>You are not signed in yet. Use <strong>Sign Up</strong> or <strong>Log In</strong> above to save your details for fast ordering.</p>';
      } else {
        panel.innerHTML = `
          <div class="lf-profile-box">
            <p><strong>Name:</strong> ${escapeHtml(profile.name || 'Lawn Care Pro')}</p>
            <p><strong>Business:</strong> ${escapeHtml(profile.business || 'Not specified')}</p>
            <p><strong>Email:</strong> ${escapeHtml(profile.email)}</p>
            ${profile.package ? `<p><strong>Selected Package:</strong> ${escapeHtml(profile.package)}</p>` : ''}
          </div>
          <div class="lf-profile-actions">
            <a href="contact.html?action=Place+Order" class="lf-btn-signup lf-full-btn">Place Order Now &rarr;</a>
            <button type="button" class="lf-btn-login lf-full-btn" id="lfLogoutBtn">Log Out</button>
          </div>
        `;
        const logoutBtn = document.getElementById('lfLogoutBtn');
        if (logoutBtn) {
          logoutBtn.addEventListener('click', () => saveProfile(null));
        }
      }
    }
  }

  function setupMobileDrawer() {
    const drawer = document.getElementById('lfMobileDrawer');
    const openBtn = document.getElementById('lfOpenDrawerBtn');
    const closeBtn = document.getElementById('lfCloseDrawerBtn');
    if (!drawer || !openBtn || !closeBtn) return;

    const scroller = drawer.querySelector('.lf-drawer__scroller');
    const sheet = drawer.querySelector('.lf-drawer__sheet');

    async function openDrawer() {
      drawer.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
      if (scroller) {
        if (!CSS.supports('scroll-initial-target', 'nearest')) {
          scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
        scroller.scrollTo({ left: 0, behavior: 'auto' });
      }
    }

    function closeDrawer() {
      if (!drawer.open) return;
      if (scroller && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
        setTimeout(() => {
          if (drawer.open) drawer.close();
          openBtn.setAttribute('aria-expanded', 'false');
        }, 240);
      } else {
        drawer.close();
        openBtn.setAttribute('aria-expanded', 'false');
      }
    }

    openBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => {
      if (sheet && !sheet.contains(e.target)) closeDrawer();
    });
    drawer.addEventListener('cancel', (e) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawer();
      }
    });

    const dWish = document.getElementById('lfDrawerWishlistBtn');
    const dProf = document.getElementById('lfDrawerProfileBtn');
    const dLogin = document.getElementById('lfDrawerLoginBtn');
    const dSignup = document.getElementById('lfDrawerSignupBtn');
    const wishDialog = document.getElementById('lfWishlistDrawer');

    if (dWish && wishDialog) {
      dWish.addEventListener('click', () => {
        closeDrawer();
        setTimeout(() => wishDialog.showModal(), 250);
      });
    }
    if (dProf) {
      dProf.addEventListener('click', () => {
        closeDrawer();
        setTimeout(() => openAuthDialog(getProfile() ? 'profile' : 'login'), 250);
      });
    }
    if (dLogin) {
      dLogin.addEventListener('click', () => {
        closeDrawer();
        setTimeout(() => openAuthDialog('login'), 250);
      });
    }
    if (dSignup) {
      dSignup.addEventListener('click', () => {
        closeDrawer();
        setTimeout(() => openAuthDialog('signup'), 250);
      });
    }
  }

  function setupMobileBottomBar() {
    const bar = document.getElementById('lfMobileBottomBar');
    const indicator = document.getElementById('lfMbarIndicator');
    if (!bar || !indicator) return;

    const active = bar.querySelector('.lf-mbar-item.is-active') || bar.querySelector('.lf-mbar-item');
    function positionIndicator(target) {
      if (!target) return;
      indicator.style.width = `${target.offsetWidth}px`;
      indicator.style.transform = `translateX(${target.offsetLeft}px)`;
    }
    positionIndicator(active);
    window.addEventListener('resize', () => positionIndicator(bar.querySelector('.lf-mbar-item.is-active')));

    let lastY = window.scrollY;
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        if (y > lastY + 12 && y > 120) {
          bar.classList.add('is-compact');
        } else if (y < lastY - 8) {
          bar.classList.remove('is-compact');
        }
        lastY = y;
      },
      { passive: true }
    );
  }

  function openAuthDialog(tabName) {
    const dialog = document.getElementById('lfAuthDialog');
    if (!dialog) return;
    switchAuthTab(tabName || 'signup');
    if (!dialog.open) dialog.showModal();
  }

  function switchAuthTab(tabName) {
    const title = document.getElementById('lfAuthDialogTitle');
    const signupForm = document.getElementById('lfSignupForm');
    const loginForm = document.getElementById('lfLoginForm');
    const profilePanel = document.getElementById('lfProfilePanel');
    const feedback = document.getElementById('lfAuthFeedback');

    if (feedback) feedback.hidden = true;
    document.querySelectorAll('.lf-auth-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-auth-tab') === tabName);
    });

    if (signupForm) signupForm.hidden = tabName !== 'signup';
    if (loginForm) loginForm.hidden = tabName !== 'login';
    if (profilePanel) profilePanel.hidden = tabName !== 'profile';
    if (title) {
      title.textContent =
        tabName === 'login' ? 'Log In' : tabName === 'profile' ? 'My Profile' : 'Sign Up (Free)';
    }
  }

  function setupDialogs() {
    const wishlistDrawer = document.getElementById('lfWishlistDrawer');
    const wishlistBtn = document.getElementById('lfWishlistBtn');
    const closeWishlist = document.getElementById('lfCloseWishlistBtn');
    if (wishlistBtn && wishlistDrawer) {
      wishlistBtn.addEventListener('click', () => wishlistDrawer.showModal());
      if (closeWishlist) closeWishlist.addEventListener('click', () => wishlistDrawer.close());
      wishlistDrawer.addEventListener('click', (e) => {
        if (e.target === wishlistDrawer) wishlistDrawer.close();
      });
    }

    const authDialog = document.getElementById('lfAuthDialog');
    const closeAuth = document.getElementById('lfCloseAuthBtn');
    const profileBtn = document.getElementById('lfProfileBtn');
    const loginBtn = document.getElementById('lfLoginTrigger');
    const signupBtn = document.getElementById('lfSignupTrigger');

    if (closeAuth && authDialog) {
      closeAuth.addEventListener('click', () => authDialog.close());
      authDialog.addEventListener('click', (e) => {
        if (e.target === authDialog) authDialog.close();
      });
    }
    if (profileBtn) profileBtn.addEventListener('click', () => openAuthDialog(getProfile() ? 'profile' : 'login'));
    if (loginBtn) loginBtn.addEventListener('click', () => openAuthDialog(getProfile() ? 'profile' : 'login'));
    if (signupBtn) {
      signupBtn.addEventListener('click', () => {
        if (getProfile()) {
          window.location.href = 'contact.html?action=Place+Order';
        } else {
          openAuthDialog('signup');
        }
      });
    }

    document.querySelectorAll('.lf-auth-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchAuthTab(tab.getAttribute('data-auth-tab')));
    });

    const signupForm = document.getElementById('lfSignupForm');
    const loginForm = document.getElementById('lfLoginForm');
    const feedback = document.getElementById('lfAuthFeedback');

    if (signupForm) {
      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(signupForm);
        const profile = {
          name: String(fd.get('name') || '').trim(),
          business: String(fd.get('business') || '').trim(),
          email: String(fd.get('email') || '').trim(),
          package: String(fd.get('package') || '').trim(),
        };
        saveProfile(profile);

        // Notify team inbox silently
        try {
          fetch('https://formsubmit.co/ajax/lawnflowstudio@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: `🌿 New Sign Up: ${profile.business} (${profile.name})`,
              name: profile.name,
              business_name: profile.business,
              email: profile.email,
              package_interest: profile.package,
            }),
          }).catch(() => {});
        } catch {}

        if (feedback) {
          feedback.textContent = 'Account created! Redirecting to your profile...';
          feedback.hidden = false;
        }
        setTimeout(() => switchAuthTab('profile'), 450);
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(loginForm);
        const email = String(fd.get('email') || '').trim();
        const business = String(fd.get('business') || '').trim();
        const existing = getProfile();
        saveProfile({
          name: existing?.name || email.split('@')[0],
          business: business || existing?.business || 'Lawn Care Business',
          email,
          package: existing?.package || '',
        });
        switchAuthTab('profile');
      });
    }
  }

  function setupWishlistButtons() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wishlist-id]');
      if (!btn) return;
      e.preventDefault();
      const id = btn.getAttribute('data-wishlist-id');
      const name = btn.getAttribute('data-wishlist-name') || 'Lawnflow Package';
      const meta = btn.getAttribute('data-wishlist-meta') || '';
      const url = btn.getAttribute('data-wishlist-url') || 'contact.html?action=Place+Order';

      const list = getWishlist();
      const exists = list.some((item) => item.id === id);
      if (exists) {
        saveWishlist(list.filter((item) => item.id !== id));
      } else {
        list.unshift({ id, name, meta, url });
        saveWishlist(list);
      }
    });
  }

  function hydrateContactQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const pkg = params.get('package');
    const reqSelect = document.getElementById('demoRequestType');
    const pkgSelect = document.getElementById('demoPackage');

    if (action && reqSelect) {
      for (const opt of reqSelect.options) {
        if (opt.value.toLowerCase() === action.toLowerCase()) {
          reqSelect.value = opt.value;
          break;
        }
      }
    }
    if (pkg && pkgSelect) {
      for (const opt of pkgSelect.options) {
        if (opt.value.toLowerCase() === pkg.toLowerCase()) {
          pkgSelect.value = opt.value;
          break;
        }
      }
    }
  }

  function initShell() {
    const activeKey = getCurrentPageKey();
    const header = document.getElementById('navbar');
    if (header) {
      header.className = 'lf-site-header';
      header.innerHTML = buildHeaderMarkup(activeKey);
    }

    buildDialogsAndMobileBar(activeKey);
    startCountdown();
    setupSearch('lfHeaderSearch', 'lfSearchResults');
    setupSearch('lfDrawerSearch', 'lfDrawerSearchResults');
    setupMobileDrawer();
    setupMobileBottomBar();
    setupDialogs();
    setupWishlistButtons();
    syncWishlistUI();
    syncProfileUI();
    hydrateContactQueryParams();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
