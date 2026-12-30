(function () {
  const PROFILE_KEY = 'lawnflow_profile_v1';
  const OFFER_DEADLINE = new Date('2026-12-31T23:59:59').getTime();

  const SEARCH_ITEMS = [
    { title: 'Website Development & Brand Identity (HTML & Tailwind CSS)', url: 'services.html', tag: 'Services' },
    { title: 'Basic / Starter — $18 (3 Days Delivery • 88% Off)', url: 'contact.html?action=Place+Order&package=Basic+%2F+Starter+Landing+Page+(%2418+%E2%80%94+3+Days)', tag: '88% Off' },
    { title: 'Standard Growth Website — $30 (7 Days Delivery)', url: 'contact.html?action=Place+Order&package=Standard+Growth+Website+(%2430+%E2%80%94+7+Days)', tag: 'Popular' },
    { title: 'Premium Pro Business Site — $60 (7 Days Delivery)', url: 'contact.html?action=Place+Order&package=Premium+Pro+Business+Site+(%2460+%E2%80%94+7+Days)', tag: '88% Off' },
    { title: 'About Lawnflow Studio', url: 'about.html', tag: 'Page' },
    { title: 'Portfolio Showcase (7 Real Projects)', url: 'portfolio.html', tag: 'Page' },
    { title: 'Executive Lawn Care Case Study', url: 'project-executive-lawn-care.html', tag: 'Project' },
    { title: 'GreenArtisans Luxury Landscaping', url: 'project-greenartisans.html', tag: 'Project' },
    { title: 'Greenly Lawn Care Website', url: 'project-greenly-lawn-care.html', tag: 'Project' },
    { title: 'J&B Lawn Services Funnel', url: 'project-jb-lawn-services.html', tag: 'Project' },
    { title: 'Garden Paradise Landscaping', url: 'project-garden-paradise.html', tag: 'Project' },
    { title: 'Evergreen Landscaping Store', url: 'project-evergreen-landscaping.html', tag: 'Project' },
    { title: 'TJH Outdoor LLC Website', url: 'project-tjh-outdoor.html', tag: 'Project' },
    { title: 'Frequently Asked Questions (FAQ)', url: 'faq.html', tag: 'Page' },
    { title: 'Book Free Custom Demo / Place Order', url: 'contact.html', tag: 'Contact' },
  ];

  const NAV_LINKS = [
    { label: 'Home', href: 'index.html', key: 'home' },
    { label: 'About', href: 'about.html', key: 'about' },
    { label: 'Services', href: 'services.html', key: 'services' },
    { label: 'Portfolio', href: 'portfolio.html', key: 'portfolio' },
    { label: 'Reviews', href: 'reviews.html', key: 'reviews' },
    { label: 'FAQ', href: 'faq.html', key: 'faq' },
    { label: 'Contact', href: 'contact.html', key: 'contact' },
  ];

  const MOBILE_BAR_LINKS = [
    { label: 'Home', href: 'index.html', key: 'home', icon: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
    { label: 'Services', href: 'services.html', key: 'services', icon: '<polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.6 5.8 21 7 14 2 9.3 9 8.5"/>' },
    { label: 'Portfolio', href: 'portfolio.html', key: 'portfolio', icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/>' },
    { label: 'FAQ', href: 'faq.html', key: 'faq', icon: '<circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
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
    if (file === 'about.html') return 'about';
    if (file === 'services.html') return 'services';
    if (file === 'portfolio.html' || file.startsWith('project-')) return 'portfolio';
    if (file === 'reviews.html') return 'reviews';
    if (file === 'faq.html') return 'faq';
    if (file === 'contact.html') return 'contact';
    return 'home';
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
    } catch { }
    syncProfileUI();
  }

  function buildHeaderMarkup(activeKey) {
    const navItemsHtml = NAV_LINKS.map((item) => {
      const isActive = item.key === activeKey;
      return `
        <a href="${item.href}" class="navbar__link ${isActive ? 'active-link' : ''}" ${isActive ? 'aria-current="page"' : ''}>${item.label}</a>
      `;
    }).join('');

    return `
      <div class="lf-countdown-bar" role="region" aria-label="New Year Special Offer">
        <div class="lf-countdown-bar__inner">
          <span class="lf-countdown-pill">NEW YEAR OFFER</span>
          <span class="lf-countdown-text"><strong>88% OFF</strong> Website Development &amp; Brand Identity (Dec 27–31) &bull; Free Demo</span>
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

      <div class="navbar__container">
        <a href="index.html" class="navbar__logo" id="navLogo" aria-label="Lawnflow Studio">
          <img src="assets/logo-black.webp" alt="Lawnflow Studio" class="navbar__brand-logo navbar__brand-logo--dark" width="180" height="48" decoding="async" />
          <img src="assets/logo-white.webp" alt="Lawnflow Studio" class="navbar__brand-logo navbar__brand-logo--light" width="180" height="48" decoding="async" />
        </a>

        <nav class="navbar__nav" id="navMenu" aria-label="Primary">
          ${navItemsHtml}
        </nav>

        <div class="navbar__actions">
          <button type="button" class="lf-search-icon-btn" id="lfSearchOpenBtn" aria-label="Search site" aria-expanded="false" aria-controls="lfSearchModal">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          <div class="lf-auth-buttons" id="lfAuthBtnGroup">
            <button type="button" class="lf-btn-login" id="lfLoginTrigger">Log In</button>
            <button type="button" class="lf-btn-signup" id="lfSignupTrigger">Sign Up</button>
          </div>

          <button type="button" class="lf-icon-action" id="lfProfileBtn" aria-label="My Profile" aria-controls="lfAuthDialog" hidden>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span class="lf-profile-status-dot" aria-hidden="true"></span>
          </button>

          <button type="button" class="hamburger" id="lfOpenDrawerBtn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="lfMobileDrawer">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    `;
  }

  function buildDialogsAndMobileBar(activeKey) {
    const bottomLinksHtml = MOBILE_BAR_LINKS.map((item) => {
      const isActive = item.key === activeKey;
      return `
        <a href="${item.href}" class="lf-mbar-item ${isActive ? 'is-active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
          <span>${item.label}</span>
        </a>
      `;
    }).join('');

    const drawerLinksHtml = NAV_LINKS.map((item, idx) => {
      const isActive = item.key === activeKey;
      return `
        <li style="--i:${idx}">
          <a href="${item.href}" class="lf-drawer-link ${isActive ? 'is-active' : ''}" ${isActive ? 'aria-current="page"' : ''}>
            <span>${item.label}</span>
          </a>
        </li>
      `;
    }).join('');

    const wrapper = document.createElement('div');
    wrapper.id = 'lfShellOverlays';
    wrapper.innerHTML = `
      <!-- Search Popover Dialog (opens only when user clicks the single Search icon) -->
      <dialog class="lf-modal-dialog" id="lfSearchModal" aria-label="Search site">
        <div class="lf-modal-card">
          <div class="lf-modal-head">
            <h2>Search</h2>
            <button type="button" class="lf-modal-close" id="lfCloseSearchBtn" aria-label="Close search">&times;</button>
          </div>
          <div class="lf-drawer__search">
            <input type="search" id="lfSearchInput" class="lf-search-input" placeholder="Search services, packages, portfolio..." autocomplete="off" autofocus aria-label="Search packages and projects" />
            <div class="lf-search-results" id="lfSearchResults"></div>
          </div>
        </div>
      </dialog>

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
            <ul class="lf-drawer__links">
              ${drawerLinksHtml}
            </ul>
            <div class="lf-drawer__footer" id="lfDrawerAuthFooter">
              <div class="lf-drawer__auth-row" id="lfDrawerAuthButtons">
                <button type="button" class="lf-btn-login" id="lfDrawerLoginBtn">Log In</button>
                <button type="button" class="lf-btn-signup" id="lfDrawerSignupBtn">Sign Up</button>
              </div>
              <button type="button" class="lf-drawer-pill-btn" id="lfDrawerProfileBtn" hidden>My Profile</button>
            </div>
          </nav>
        </div>
      </dialog>

      <!-- Sign Up / Log In / Profile Dialog -->
      <dialog class="lf-modal-dialog" id="lfAuthDialog" aria-label="Account Access">
        <div class="lf-modal-card">
          <div class="lf-modal-head">
            <h2 id="lfAuthDialogTitle">Sign Up</h2>
            <button type="button" class="lf-modal-close" id="lfCloseAuthBtn" aria-label="Close account modal" autofocus>&times;</button>
          </div>

          <div class="lf-auth-tabs" id="lfAuthTabs" role="tablist">
            <button type="button" class="lf-auth-tab is-active" data-auth-tab="signup">Sign Up</button>
            <button type="button" class="lf-auth-tab" data-auth-tab="login">Log In</button>
            <button type="button" class="lf-auth-tab" data-auth-tab="profile" id="lfProfileTabBtn" hidden>Profile</button>
          </div>

          <form id="lfSignupForm" class="lf-auth-form">
            <label>Full Name *<input type="text" name="name" required placeholder="John Henderson" /></label>
            <label>Business Name *<input type="text" name="business" required placeholder="Henderson Lawn Care LLC" /></label>
            <label>Email Address *<input type="email" name="email" required placeholder="john@company.com" /></label>
            <label>Password *<input type="password" name="password" required minlength="6" placeholder="Create password" /></label>
            <label>Service Interest
              <select name="package">
                <option value="Basic / Starter ($18 — 3 Days)">Website Development — Basic ($18 • 3 Days)</option>
                <option value="Standard Growth ($30 — 7 Days)" selected>Website + Brand Identity — Standard ($30 • 7 Days)</option>
                <option value="Premium Pro ($60 — 7 Days)">Full Website + Brand Identity — Premium ($60 • 7 Days)</option>
              </select>
            </label>
            <button type="submit" class="lf-btn-signup lf-full-btn">Sign Up &amp; Save Account &rarr;</button>
          </form>

          <form id="lfLoginForm" class="lf-auth-form" hidden>
            <label>Email Address *<input type="email" name="email" required placeholder="you@company.com" /></label>
            <label>Password *<input type="password" name="password" required minlength="6" placeholder="Your password" /></label>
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
      tickUnit(dEl, Math.floor(diff / 86400000));
      tickUnit(hEl, Math.floor((diff % 86400000) / 3600000));
      tickUnit(mEl, Math.floor((diff % 3600000) / 60000));
      tickUnit(sEl, Math.floor((diff % 60000) / 1000));
    }

    update();
    setInterval(update, 1000);
  }

  function setupSearch() {
    const openBtn = document.getElementById('lfSearchOpenBtn');
    const modal = document.getElementById('lfSearchModal');
    const closeBtn = document.getElementById('lfCloseSearchBtn');
    const input = document.getElementById('lfSearchInput');
    const box = document.getElementById('lfSearchResults');
    if (!openBtn || !modal || !input || !box) return;

    function render(query) {
      const q = query.trim().toLowerCase();
      const matches = (q
        ? SEARCH_ITEMS.filter((item) => item.title.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q))
        : SEARCH_ITEMS.slice(0, 6));

      if (matches.length === 0) {
        box.innerHTML = '<div class="lf-search-empty">No matching pages, packages, or projects.</div>';
      } else {
        box.innerHTML = matches
          .slice(0, 8)
          .map(
            (m) => `
            <a href="${m.url}" class="lf-search-item">
              <span>${escapeHtml(m.title)}</span>
              <span class="lf-search-tag">${escapeHtml(m.tag)}</span>
            </a>`
          )
          .join('');
      }
    }

    openBtn.addEventListener('click', () => {
      render(input.value);
      modal.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
      setTimeout(() => input.focus(), 40);
    });

    function closeSearch() {
      if (modal.open) modal.close();
      openBtn.setAttribute('aria-expanded', 'false');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSearch();
    });
    modal.addEventListener('close', () => openBtn.setAttribute('aria-expanded', 'false'));
    input.addEventListener('input', () => render(input.value));
  }

  function syncProfileUI() {
    const profile = getProfile();
    const isLoggedIn = Boolean(profile && profile.email);
    const authButtons = document.getElementById('lfAuthBtnGroup');
    const profileBtn = document.getElementById('lfProfileBtn');
    const profileTabBtn = document.getElementById('lfProfileTabBtn');
    const drawerAuthButtons = document.getElementById('lfDrawerAuthButtons');
    const drawerProfileBtn = document.getElementById('lfDrawerProfileBtn');
    const panel = document.getElementById('lfProfilePanel');

    // Show Log In / Sign Up when signed out; show User Icon ONLY when signed up / signed in
    if (authButtons) authButtons.hidden = isLoggedIn;
    if (profileBtn) {
      profileBtn.hidden = !isLoggedIn;
      if (isLoggedIn) {
        profileBtn.setAttribute('title', `${profile.name || profile.email} — My Profile`);
      }
    }
    if (profileTabBtn) profileTabBtn.hidden = !isLoggedIn;
    if (drawerAuthButtons) drawerAuthButtons.hidden = isLoggedIn;
    if (drawerProfileBtn) drawerProfileBtn.hidden = !isLoggedIn;

    if (panel) {
      if (!isLoggedIn) {
        panel.innerHTML = '';
      } else {
        panel.innerHTML = `
          <div class="lf-profile-box">
            <p><strong>Name:</strong> ${escapeHtml(profile.name || 'Lawn Care Pro')}</p>
            <p><strong>Business:</strong> ${escapeHtml(profile.business || 'Not specified')}</p>
            <p><strong>Email:</strong> ${escapeHtml(profile.email)}</p>
            ${profile.package ? `<p><strong>Package:</strong> ${escapeHtml(profile.package)}</p>` : ''}
          </div>
          <div class="lf-profile-actions">
            <a href="contact.html?action=Place+Order" class="lf-btn-signup lf-full-btn">Place Order Now &rarr;</a>
            <button type="button" class="lf-btn-login lf-full-btn" id="lfLogoutBtn">Log Out</button>
          </div>
        `;
        const logoutBtn = document.getElementById('lfLogoutBtn');
        if (logoutBtn) {
          logoutBtn.addEventListener('click', () => {
            saveProfile(null);
            switchAuthTab('login');
          });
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

    const dProf = document.getElementById('lfDrawerProfileBtn');
    const dLogin = document.getElementById('lfDrawerLoginBtn');
    const dSignup = document.getElementById('lfDrawerSignupBtn');

    if (dProf) {
      dProf.addEventListener('click', () => {
        closeDrawer();
        setTimeout(() => openAuthDialog('profile'), 250);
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

  function setupAuthDialog() {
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
    if (profileBtn) profileBtn.addEventListener('click', () => openAuthDialog('profile'));
    if (loginBtn) loginBtn.addEventListener('click', () => openAuthDialog('login'));
    if (signupBtn) signupBtn.addEventListener('click', () => openAuthDialog('signup'));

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
          savedAt: new Date().toISOString(),
        };
        saveProfile(profile);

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
          }).catch(() => { });
        } catch { }

        if (feedback) {
          feedback.textContent = 'Account saved! Your profile icon is now active in the header.';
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
        const existing = getProfile();
        saveProfile({
          name: existing?.name || email.split('@')[0],
          business: existing?.business || 'Lawn Care Business',
          email,
          package: existing?.package || '',
          savedAt: new Date().toISOString(),
        });
        if (feedback) {
          feedback.textContent = 'Signed in! Your profile icon is now active.';
          feedback.hidden = false;
        }
        setTimeout(() => switchAuthTab('profile'), 350);
      });
    }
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

  function setupPageSignupForm() {
    const form = document.getElementById('pageSignupForm');
    const successBox = document.getElementById('pageSignupSuccess');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const profile = {
        name: String(fd.get('name') || '').trim(),
        business: String(fd.get('business') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        package: String(fd.get('package') || '').trim(),
        brief: String(fd.get('brief') || '').trim(),
        savedAt: new Date().toISOString(),
      };
      saveProfile(profile);

      try {
        fetch('https://formsubmit.co/ajax/lawnflowstudio@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: `🌿 New Project Sign Up: ${profile.business} (${profile.name})`,
            name: profile.name,
            business_name: profile.business,
            email: profile.email,
            package: profile.package,
            brief: profile.brief,
          }),
        }).catch(() => {});
      } catch {}

      if (successBox) {
        successBox.style.display = 'block';
        successBox.innerHTML = `Account saved for <strong>${escapeHtml(profile.business)}</strong>! Your profile icon is now active in the header, and our team received your project details.`;
      }
    });
  }

  function initShell() {
    const activeKey = getCurrentPageKey();
    const header = document.getElementById('navbar');
    if (header) {
      header.className = 'navbar lf-one-line-header';
      header.innerHTML = buildHeaderMarkup(activeKey);
    }

    buildDialogsAndMobileBar(activeKey);
    startCountdown();
    setupSearch();
    setupMobileDrawer();
    setupMobileBottomBar();
    setupAuthDialog();
    setupPageSignupForm();
    syncProfileUI();
    hydrateContactQueryParams();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
