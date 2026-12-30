(function () {
  const PORTFOLIO_ITEMS = [
    // Brand Identity (5)
    {
      id: 'brand-good-fellas',
      category: 'brand',
      categoryLabel: 'Brand Identity',
      title: 'Good Fellas Landscaping LLC',
      summary: 'Custom crest logo, tree & turf emblem, and bold metallic-green brand identity built for yard & landscape authority.',
      img: 'assets/Logo.webp',
      alt: 'Good Fellas Landscaping LLC Brand Identity Logo',
      href: 'project-good-fellas-brand.html',
      keywords: 'good fellas landscaping brand identity logo crest tree green metallic',
    },
    {
      id: 'brand-gera-lawncare',
      category: 'brand',
      categoryLabel: 'Brand Identity',
      title: "G&E Gera's Lawncare",
      summary: 'Hexagonal 3D turf-stripe emblem with phone-ready badge typography designed for truck wraps and yard signs.',
      img: 'assets/Logo-1.webp',
      alt: "G&E Gera's Lawncare Brand Identity Logo",
      href: 'project-gera-lawncare-brand.html',
      keywords: 'gera lawncare g&e brand identity logo hexagon stripe truck wrap',
    },
    {
      id: 'brand-jenkins-sons',
      category: 'brand',
      categoryLabel: 'Brand Identity',
      title: "Jenkins And Son's",
      summary: 'Zero-turn mower illustration paired with clean green-and-charcoal crest typography for family lawn care pride.',
      img: 'assets/Logo-2.webp',
      alt: "Jenkins And Son's Brand Identity Logo",
      href: 'project-jenkins-sons-brand.html',
      keywords: 'jenkins and sons mower brand identity logo lawn care family',
    },
    {
      id: 'brand-big-league',
      category: 'brand',
      categoryLabel: 'Brand Identity',
      title: 'Big League Lawns & Property Management',
      summary: 'Patriotic turf-stripe shield and bold commercial-grade wordmark built to stand out on uniforms and trailers.',
      img: 'assets/Logo-Design.webp',
      alt: 'Big League Lawns & Property Management Brand Identity Logo',
      href: 'project-big-league-brand.html',
      keywords: 'big league lawns property management brand identity logo shield',
    },
    {
      id: 'brand-mahoneys',
      category: 'brand',
      categoryLabel: 'Brand Identity',
      title: "Mahoney's Lawn Care",
      summary: 'High-contrast orange zero-turn mower emblem and custom script-paired wordmark for instant local recognition.',
      img: 'assets/Logo-JPG-File.webp',
      alt: "Mahoney's Lawn Care Brand Identity Logo",
      href: 'project-mahoneys-brand.html',
      keywords: 'mahoneys lawn care brand identity logo orange mower script',
    },

    // Website Development (7)
    {
      id: 'web-executive',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'Executive Lawn Care',
      summary: 'High-converting homepage redesign for a Collin County, Texas lawn care company targeting residential homeowners.',
      img: 'Protfolio/High-Converting Website Redesign for Executive Lawn Care/mockup.webp',
      alt: 'Executive Lawn Care Website Redesign Mockup',
      href: 'project-executive-lawn-care.html',
      keywords: 'executive lawn care website development redesign collin county texas quote',
    },
    {
      id: 'web-greenartisans',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'GreenArtisans',
      summary: 'Clean luxury landscaping website showcasing custom outdoor living spaces and bespoke garden transformations.',
      img: 'Protfolio/Luxury Landscaping Website Design for GreenArtisans/GreatGarden Landscaping Website Mockup.webp',
      alt: 'GreenArtisans Luxury Landscaping Website Mockup',
      href: 'project-greenartisans.html',
      keywords: 'greenartisans luxury landscaping website development outdoor living',
    },
    {
      id: 'web-greenly',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'Greenly Lawn Care',
      summary: 'Mobile-first lawn care website engineered for fast local bookings and recurring mowing services.',
      img: 'Protfolio/Modern & Responsive Website Design for Greenly Lawn Care/Greenly Lawn Care Website Mockup.webp',
      alt: 'Greenly Lawn Care Website Mockup',
      href: 'project-greenly-lawn-care.html',
      keywords: 'greenly lawn care website development mobile responsive booking',
    },
    {
      id: 'web-jb',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'J&B Lawn Services',
      summary: 'Lead-generation homepage built to establish local authority and capture instant yard maintenance quotes.',
      img: 'Protfolio/Lead-Gen Website Design for J&B Lawn Services/J&B Lawn Services Product Mockup.webp',
      alt: 'J&B Lawn Services Lead-Gen Website Mockup',
      href: 'project-jb-lawn-services.html',
      keywords: 'j&b lawn services website development lead gen funnel quote',
    },
    {
      id: 'web-garden-paradise',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'Garden Paradise',
      summary: 'Minimalist landscaping site designed to highlight transformations, core services, and clean visual proof.',
      img: 'Protfolio/Clean & Modern Landscaping Website for Garden Paradise/Garden Paradise Responsive Website Mockup.webp',
      alt: 'Garden Paradise Landscaping Website Mockup',
      href: 'project-garden-paradise.html',
      keywords: 'garden paradise landscaping website development minimalist clean',
    },
    {
      id: 'web-evergreen',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'Evergreen Landscaping',
      summary: 'Combined lawn care service booking and landscaping supply storefront built for multi-service contractors.',
      img: 'Protfolio/E-Commerce & Service Website Design for Evergreen Landscaping/Evergreen Landscaping Desk Mockup.webp',
      alt: 'Evergreen Landscaping Website Mockup',
      href: 'project-evergreen-landscaping.html',
      keywords: 'evergreen landscaping website development ecommerce store service',
    },
    {
      id: 'web-tjh',
      category: 'website',
      categoryLabel: 'Website Development',
      title: 'TJH Outdoor LLC',
      summary: 'Trust-building local authority website highlighting crew craftsmanship across Howell and Mid-Michigan.',
      img: 'Protfolio/Trust-Building Website Design for TJH Outdoor LLC/TJH Outdoor Responsive Website Mockup.webp',
      alt: 'TJH Outdoor LLC Website Mockup',
      href: 'project-tjh-outdoor.html',
      keywords: 'tjh outdoor llc website development michigan authority trust',
    },
  ];

  window.LAWNFLOW_PORTFOLIO = PORTFOLIO_ITEMS;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initWorkShowcase() {
    const grid = document.getElementById('workGrid');
    const showMoreBtn = document.getElementById('workShowMoreBtn');
    const countLabel = document.getElementById('workCountLabel');
    const searchInput = document.getElementById('workSearchInput');
    const filterButtons = Array.from(document.querySelectorAll('[data-work-filter]'));

    if (!grid) return;

    let activeFilter = 'all';
    let expanded = false;
    let searchQuery = '';

    function getVisibleItems() {
      const q = searchQuery.trim().toLowerCase();

      if (q) {
        const matched = PORTFOLIO_ITEMS.filter((item) => {
          if (activeFilter !== 'all' && item.category !== activeFilter) return false;
          const hay = `${item.title} ${item.categoryLabel} ${item.summary} ${item.keywords}`.toLowerCase();
          return hay.includes(q);
        });
        return { visible: matched, total: matched.length, hasMore: false };
      }

      if (activeFilter === 'all') {
        const brands = PORTFOLIO_ITEMS.filter((i) => i.category === 'brand');
        const webs = PORTFOLIO_ITEMS.filter((i) => i.category === 'website');
        if (expanded) {
          const allMixed = [];
          const maxLen = Math.max(brands.length, webs.length);
          for (let i = 0; i < maxLen; i++) {
            if (brands[i]) allMixed.push(brands[i]);
            if (webs[i]) allMixed.push(webs[i]);
          }
          return { visible: allMixed, total: PORTFOLIO_ITEMS.length, hasMore: false };
        }
        // Default "All": 3 Brand Identity + 3 Website Development thumbnails
        const initial = [...brands.slice(0, 3), ...webs.slice(0, 3)];
        return { visible: initial, total: PORTFOLIO_ITEMS.length, hasMore: PORTFOLIO_ITEMS.length > 6 };
      }

      const categoryItems = PORTFOLIO_ITEMS.filter((i) => i.category === activeFilter);
      if (expanded) {
        return { visible: categoryItems, total: categoryItems.length, hasMore: false };
      }
      return {
        visible: categoryItems.slice(0, 3),
        total: categoryItems.length,
        hasMore: categoryItems.length > 3,
      };
    }

    function render() {
      const { visible, total, hasMore } = getVisibleItems();

      if (visible.length === 0) {
        grid.innerHTML = `
          <div class="work-empty">
            <p>No projects matched "<strong>${escapeHtml(searchQuery)}</strong>".</p>
            <button type="button" class="portfolio-pill active" id="workResetSearch">Show All Work</button>
          </div>
        `;
        const resetBtn = document.getElementById('workResetSearch');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            searchQuery = '';
            activeFilter = 'all';
            expanded = false;
            if (searchInput) searchInput.value = '';
            updateFilterButtons();
            render();
          });
        }
      } else {
        grid.innerHTML = visible
          .map(
            (item) => `
            <article class="project-demo-card work-card ${item.category === 'brand' ? 'work-card--brand' : ''}">
              <a href="${escapeHtml(item.href)}" class="project-demo-card__thumb work-card__thumb-link" aria-label="View ${escapeHtml(item.title)} case study">
                <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async" />
                <span class="project-demo-card__tag ${item.category === 'brand' ? 'work-tag--brand' : 'work-tag--web'}">${escapeHtml(item.categoryLabel)}</span>
              </a>
              <div class="project-demo-card__body">
                <h3 class="project-demo-card__name">${escapeHtml(item.title)}</h3>
                <p class="project-demo-card__short-desc">${escapeHtml(item.summary)}</p>
                <a href="${escapeHtml(item.href)}" class="project-demo-card__btn">
                  <span>View Case Study &rarr;</span>
                </a>
              </div>
            </article>
          `
          )
          .join('');
      }

      if (countLabel) {
        countLabel.textContent = `Showing ${visible.length} of ${total} projects`;
      }

      if (showMoreBtn) {
        showMoreBtn.hidden = !hasMore && !expanded;
        if (hasMore) {
          showMoreBtn.hidden = false;
          showMoreBtn.textContent = `Show More Projects (${total - visible.length} more)`;
        } else if (expanded && !searchQuery.trim()) {
          showMoreBtn.hidden = false;
          showMoreBtn.textContent = 'Show Fewer Projects';
        } else {
          showMoreBtn.hidden = true;
        }
      }
    }

    function updateFilterButtons() {
      filterButtons.forEach((btn) => {
        const isSelected = btn.getAttribute('data-work-filter') === activeFilter;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-work-filter') || 'all';
        expanded = false;
        updateFilterButtons();
        render();
      });
    });

    if (showMoreBtn) {
      showMoreBtn.addEventListener('click', () => {
        expanded = !expanded;
        render();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value;
        render();
      });
    }

    updateFilterButtons();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkShowcase);
  } else {
    initWorkShowcase();
  }
})();
