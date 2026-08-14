/* ==========================================================================
   WEBNEXTS IT Agency - Public Application Logic
   Controls UI rendering, filtering, navigation, animations & toasts
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initPublicSite();
  initRouter();
  subscribeDataUpdates();
});

/* --- Public Site Renderer & Event Handlers --- */
function initPublicSite() {
  renderPortfolioGrid('all');
  initHeaderScroll();
  initMobileNav();
  initContactForm();
  updateDOMFromStore();
  initBackgroundAnimation();
}

// Re-render DOM elements from central data store
function updateDOMFromStore() {
  const store = window.webnextsStore;
  
  // Location Binding (Required ID)
  const locEl = document.getElementById("agency-location");
  if (locEl) {
    locEl.textContent = store.content.agencyLocation;
  }

  // Hero Headlines
  const heroHead = document.getElementById("hero-headline-text");
  if (heroHead) heroHead.textContent = store.content.heroHeadline;

  const heroSub = document.getElementById("hero-subheadline-text");
  if (heroSub) heroSub.textContent = store.content.heroSubheadline;

  // About Text
  const aboutEl = document.getElementById("about-description-text");
  if (aboutEl) aboutEl.textContent = store.content.aboutText;

  // Logos
  const brandLogos = document.querySelectorAll(".brand-logo-img");
  brandLogos.forEach(img => {
    img.src = store.content.logoUrl;
    cleanLogoImage(img, store.content.logoUrl);
  });
}

function cleanLogoImage(imgEl, originalSrc) {
  if (!originalSrc || originalSrc.startsWith("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA")) {
    return;
  }
  const tempImg = new Image();
  tempImg.crossOrigin = "anonymous";
  tempImg.onload = () => {
    try {
      const c = document.createElement("canvas");
      c.width = tempImg.width;
      c.height = tempImg.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(tempImg, 0, 0);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] < 35 && d[i+1] < 35 && d[i+2] < 35) {
          d[i+3] = 0; // Set alpha to 0 for black background pixels
        }
      }
      ctx.putImageData(imgData, 0, 0);
      imgEl.src = c.toDataURL("image/png");
    } catch(e) {
      console.warn("Logo clean skipped", e);
    }
  };
  tempImg.src = originalSrc;
}

// Data Store Event Subscription for Real-Time Sync
function subscribeDataUpdates() {
  window.webnextsStore.subscribe((event, data) => {
    if (event === "PORTFOLIO_CHANGED") {
      const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
      renderPortfolioGrid(activeFilter);
    } else if (event === "LOCATION_UPDATED") {
      const locEl = document.getElementById("agency-location");
      if (locEl) locEl.textContent = data;
    } else if (event === "LOGO_UPDATED") {
      document.querySelectorAll(".brand-logo-img").forEach(img => img.src = data);
    } else if (event === "CONTENT_UPDATED") {
      updateDOMFromStore();
    }
  });
}

/* --- Render Portfolio Grid & Category Filtering --- */
function renderPortfolioGrid(filterCategory = 'all') {
  const gridContainer = document.getElementById("portfolio-grid-container");
  if (!gridContainer) return;

  const items = window.webnextsStore.getPortfolio();
  const filtered = filterCategory === 'all' 
    ? items 
    : items.filter(item => item.category === filterCategory);

  if (filtered.length === 0) {
    gridContainer.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
        <p style="font-size: 1.1rem; margin-bottom: 1rem;">No projects found under this category.</p>
        <button onclick="filterPortfolio('all')" class="btn btn-outline-green btn-sm">View All Projects</button>
      </div>
    `;
    return;
  }

  gridContainer.innerHTML = filtered.map(item => `
    <div class="portfolio-card" data-category="${item.category}">
      <div class="portfolio-img-wrap">
        <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'">
        <span class="portfolio-badge">${item.categoryLabel}</span>
      </div>
      <div class="portfolio-body">
        <div>
          <h3 class="portfolio-title">${item.title}</h3>
          <p class="portfolio-desc">${item.description}</p>
        </div>
        <div class="portfolio-footer">
          <a href="${item.link}" target="_blank" rel="noopener" class="portfolio-link">
            Live Preview
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
          <button onclick="openDemoModal('${item.id}')" class="btn btn-secondary btn-sm">Details</button>
        </div>
      </div>
    </div>
  `).join("");
}

// Window Global for Category Filter Buttons
window.filterPortfolio = function(category) {
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    if (btn.dataset.filter === category) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
  renderPortfolioGrid(category);
};

/* --- Header Scroll Effect & ScrollSpy --- */
function initHeaderScroll() {
  const header = document.getElementById("main-header");
  if (!header) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
    updateScrollSpy();
  });
}

function updateScrollSpy() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  let currentId = "";

  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    const height = sec.offsetHeight;
    if (window.scrollY >= top && window.scrollY < top + height) {
      currentId = sec.getAttribute("id");
    }
  });

  navLinks.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${currentId}`) {
      link.classList.add("active");
    }
  });
}

/* --- Mobile Navigation Drawer & Backdrop --- */
function initMobileNav() {
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const navMenu = document.getElementById("nav-menu-drawer");
  const navLinks = document.querySelectorAll(".nav-link");

  if (!mobileToggle || !navMenu) return;

  // Create mobile backdrop if not present
  let backdrop = document.querySelector(".nav-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    document.body.appendChild(backdrop);
  }

  function toggleMenu(show) {
    if (show) {
      mobileToggle.classList.add("active");
      navMenu.classList.add("active");
      backdrop.classList.add("active");
      document.body.style.overflow = "hidden";
    } else {
      mobileToggle.classList.remove("active");
      navMenu.classList.remove("active");
      backdrop.classList.remove("active");
      document.body.style.overflow = "";
    }
  }

  mobileToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.contains("active");
    toggleMenu(!isOpen);
  });

  backdrop.addEventListener("click", () => toggleMenu(false));

  navLinks.forEach(link => {
    link.addEventListener("click", () => toggleMenu(false));
  });
}

/* --- Contact Form Submission Handler --- */
function initContactForm() {
  const form = document.getElementById("public-contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    showToast(`Thank you, ${name}! Your inquiry has been sent. We'll reply shortly.`, "success");
    form.reset();
  });
}

/* --- Toast Notification Helper --- */
window.showToast = function(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${type === 'success' ? '#00FF87' : '#EF4444'}" stroke-width="2">
      ${type === 'success' 
        ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' 
        : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "slideInRight 0.3s reverse ease forwards";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
};

/* --- Router: Toggle Public View vs Admin View --- */
function initRouter() {
  function handleRoute() {
    const hash = window.location.hash.toLowerCase();
    const pathname = window.location.pathname.toLowerCase();
    const publicView = document.getElementById("public-view");
    const adminView = document.getElementById("admin-view");

    const isAdminRoute = hash === "#admin" || hash.startsWith("#admin/") || pathname.endsWith("/admin") || pathname.endsWith("/admin/");

    if (isAdminRoute) {
      if (publicView) publicView.style.display = "none";
      if (adminView) adminView.style.display = "block";
      window.scrollTo(0, 0);
      if (window.initAdminPanelUI) window.initAdminPanelUI();
    } else {
      if (publicView) publicView.style.display = "block";
      if (adminView) adminView.style.display = "none";
    }
  }

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("popstate", handleRoute);
  handleRoute();
}

/* --- Demo Project Detail Modal --- */
window.openDemoModal = function(id) {
  const store = window.webnextsStore;
  const item = store.getPortfolio().find(p => p.id === id);
  if (!item) return;

  const modalBackdrop = document.getElementById("public-modal-backdrop");
  if (!modalBackdrop) return;

  document.getElementById("modal-project-title").textContent = item.title;
  document.getElementById("modal-project-category").textContent = item.categoryLabel;
  document.getElementById("modal-project-desc").textContent = item.description;
  document.getElementById("modal-project-img").src = item.image;
  document.getElementById("modal-project-link").href = item.link;

  modalBackdrop.classList.add("active");
};

window.closeDemoModal = function() {
  const modalBackdrop = document.getElementById("public-modal-backdrop");
  if (modalBackdrop) modalBackdrop.classList.remove("active");
};

// Backdrop Click & Escape Key Listener for Modals
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-backdrop")) {
    e.target.classList.remove("active");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("active"));
    const navMenu = document.getElementById("nav-menu-drawer");
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const backdrop = document.querySelector(".nav-backdrop");
    if (navMenu) navMenu.classList.remove("active");
    if (mobileToggle) mobileToggle.classList.remove("active");
    if (backdrop) backdrop.classList.remove("active");
    document.body.style.overflow = "";
  }
});

/* --- Interactive HTML5 Canvas Floating AI & Web Tech Icon Network --- */
function initBackgroundAnimation() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width, height;
  let items = [];
  let mouse = { x: null, y: null, radius: 180 };

  const ICON_TYPES = ["ai-chip", "code-brackets", "globe", "atom", "terminal", "lightning", "data-node"];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createItems();
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  class FloatingTechItem {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * (width || window.innerWidth);
      this.y = initial ? Math.random() * (height || window.innerHeight) : (Math.random() < 0.5 ? -40 : height + 40);
      this.vx = (Math.random() - 0.5) * 0.45;
      this.vy = (Math.random() - 0.5) * 0.45;
      this.size = Math.random() * 14 + 18; // 18px to 32px
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.015;
      this.type = ICON_TYPES[Math.floor(Math.random() * ICON_TYPES.length)];
      this.alpha = Math.random() * 0.45 + 0.25;
      this.color = Math.random() > 0.3 ? '#00FF87' : '#60EFFF';
      this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;
      this.pulsePhase += 0.02;

      // Wrap around bounds
      if (this.x < -60) this.x = width + 60;
      if (this.x > width + 60) this.x = -60;
      if (this.y < -60) this.y = height + 60;
      if (this.y > height + 60) this.y = -60;

      // Mouse interactivity pushing icons away gently
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 2;
          this.y -= (dy / dist) * force * 2;
        }
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);

      const currentAlpha = this.alpha + Math.sin(this.pulsePhase) * 0.1;
      ctx.strokeStyle = this.color;
      ctx.fillStyle = this.color;
      ctx.globalAlpha = Math.max(0.15, Math.min(0.85, currentAlpha));
      ctx.lineWidth = 1.6;
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;

      const s = this.size;

      switch (this.type) {
        case "ai-chip":
          // Draw AI Microchip with pins and inner text
          ctx.strokeRect(-s/2, -s/2, s, s);
          const pinLen = 4;
          for (let p = -s/3; p <= s/3; p += s/3) {
            ctx.beginPath(); ctx.moveTo(p, -s/2); ctx.lineTo(p, -s/2 - pinLen); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(p, s/2); ctx.lineTo(p, s/2 + pinLen); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-s/2, p); ctx.lineTo(-s/2 - pinLen, p); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(s/2, p); ctx.lineTo(s/2 + pinLen, p); ctx.stroke();
          }
          ctx.fillRect(-s/4, -s/4, s/2, s/2);
          ctx.fillStyle = "#05080f";
          ctx.font = `900 ${Math.floor(s*0.35)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("AI", 0, 1);
          break;

        case "code-brackets":
          // Draw < /> Code icon
          ctx.font = `700 ${Math.floor(s*0.85)}px 'Space Grotesk', monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("</>", 0, 0);
          break;

        case "globe":
          // Draw Web Globe circle with lattice lines
          ctx.beginPath();
          ctx.arc(0, 0, s/2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-s/2, 0); ctx.lineTo(s/2, 0);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(0, 0, s/4, s/2, 0, 0, Math.PI * 2);
          ctx.stroke();
          break;

        case "atom":
          // Draw React/Atom orbit rings
          ctx.beginPath();
          ctx.ellipse(0, 0, s/2, s/5, Math.PI/4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(0, 0, s/2, s/5, -Math.PI/4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fill();
          break;

        case "terminal":
          // Draw Terminal window >_
          ctx.strokeRect(-s/1.8, -s/2.4, s*1.1, s*0.8);
          ctx.beginPath();
          ctx.moveTo(-s/1.8, -s/2.4 + 4); ctx.lineTo(s/1.8 - 4, -s/2.4 + 4);
          ctx.stroke();
          ctx.font = `700 ${Math.floor(s*0.35)}px monospace`;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(">_", -s/2.5, s/8);
          break;

        case "lightning":
          // Draw Fast Delivery Lightning bolt
          ctx.beginPath();
          ctx.moveTo(2, -s/2);
          ctx.lineTo(-s/3, 0);
          ctx.lineTo(1, 0);
          ctx.lineTo(-2, s/2);
          ctx.lineTo(s/3, 0);
          ctx.lineTo(-1, 0);
          ctx.closePath();
          ctx.fill();
          break;

        default:
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(0, 0, s/3, 0, Math.PI * 2);
          ctx.stroke();
          break;
      }

      ctx.restore();
    }
  }

  function createItems() {
    items = [];
    const count = Math.min(Math.floor((width * height) / 22000), 50);
    for (let i = 0; i < count; i++) {
      items.push(new FloatingTechItem());
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < items.length; i++) {
      items[i].update();
      items[i].draw();

      for (let j = i + 1; j < items.length; j++) {
        const dx = items[i].x - items[j].x;
        const dy = items[i].y - items[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130) {
          const lineAlpha = (1 - dist / 130) * 0.12;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(items[i].x, items[i].y);
          ctx.lineTo(items[j].x, items[j].y);
          ctx.strokeStyle = items[i].color;
          ctx.globalAlpha = lineAlpha;
          ctx.lineWidth = 0.7;
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  resize();
  animate();
}
