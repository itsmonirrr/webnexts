/* ==========================================================================
   WEBNEXTS IT Agency - Reactive Central Data Store
   Controls portfolio items, agency location, text content & real-time sync
   ========================================================================== */

const INITIAL_PORTFOLIO = [
  {
    id: "p1",
    title: "ApexFlow SaaS Dashboard",
    category: "web-app",
    categoryLabel: "Web App",
    description: "Ultra-fast custom analytics & user management dashboard built without framework bloat.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    link: "https://apexflow-demo.webnexts.com",
    featured: true
  },
  {
    id: "p2",
    title: "Nova Tech Agency Portal",
    category: "website",
    categoryLabel: "Website",
    description: "High-converting corporate website with dynamic dark theme and sub-second load times.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    link: "https://novatech-demo.webnexts.com",
    featured: true
  },
  {
    id: "p3",
    title: "LuxeMart E-Commerce",
    category: "ecommerce",
    categoryLabel: "E-Commerce",
    description: "Custom headless store with instant page transitions and frictionless checkout flow.",
    image: "https://images.unsplash.com/photo-1556742049-0a670f4a4591?auto=format&fit=crop&w=800&q=80",
    link: "https://luxemart-demo.webnexts.com",
    featured: true
  },
  {
    id: "p4",
    title: "Nexus Cyber Security Hub",
    category: "dashboard",
    categoryLabel: "Admin Panel",
    description: "Real-time threat monitoring dashboard with custom SVG visualization charts.",
    image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80",
    link: "https://nexus-demo.webnexts.com",
    featured: false
  },
  {
    id: "p5",
    title: "Zenith Real Estate Platform",
    category: "web-app",
    categoryLabel: "Web App",
    description: "Interactive property listing platform with instant search filtering and map integration.",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    link: "https://zenith-demo.webnexts.com",
    featured: false
  },
  {
    id: "p6",
    title: "Veloce Fleet Control",
    category: "dashboard",
    categoryLabel: "Admin Panel",
    description: "Lightweight logistics management console built for mobile and desktop efficiency.",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    link: "https://veloce-demo.webnexts.com",
    featured: false
  }
];

const INITIAL_SITE_CONTENT = {
  heroHeadline: "High-Performance Websites & Web Apps. Built Fast. Zero WordPress Mess.",
  heroSubheadline: "WEBNEXTS delivers bespoke, ultra-fast digital products for ambitious brands. No heavy plugins, no slow themes — just clean, modern code built for maximum conversion.",
  agencyLocation: "Dhaka, Bangladesh",
  agencyPhone: "01881723028",
  agencyEmail: "webnextsit@gmail.com",
  whatsappUrl: "https://wa.me/8801881723028",
  aboutText: "WEBNEXTS is an agile IT agency committed to crafting premium custom web applications and ultra-responsive websites. We eliminate the frustration of slow, vulnerable WordPress builds by delivering handcrafted, scalable software using modern frontend frameworks and razor-sharp design.",
  logoUrl: "logo/webnext.png"
};

// State Store Singleton
class DataStore {
  constructor() {
    this.portfolio = this.loadFromStorage("webnexts_portfolio", INITIAL_PORTFOLIO);
    this.content = this.loadFromStorage("webnexts_content", INITIAL_SITE_CONTENT);
    this.listeners = [];
  }

  loadFromStorage(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) {
      console.warn("LocalStorage access failed, fallback to defaults.", e);
      return fallback;
    }
  }

  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Failed to save state to localStorage.", e);
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
  }

  notify(event, data) {
    this.listeners.forEach(fn => fn(event, data));
  }

  // --- Location Updater ---
  updateLocation(newLocation) {
    this.content.agencyLocation = newLocation;
    this.saveToStorage("webnexts_content", this.content);
    this.notify("LOCATION_UPDATED", newLocation);
  }

  // --- Logo Updater ---
  updateLogo(newLogoUrl) {
    this.content.logoUrl = newLogoUrl;
    this.saveToStorage("webnexts_content", this.content);
    this.notify("LOGO_UPDATED", newLogoUrl);
  }

  // --- Content Updater ---
  updateContent(key, value) {
    this.content[key] = value;
    this.saveToStorage("webnexts_content", this.content);
    this.notify("CONTENT_UPDATED", { key, value });
  }

  // --- Portfolio CRUD Operations ---
  getPortfolio() {
    return this.portfolio;
  }

  addPortfolioItem(item) {
    const newItem = {
      id: "p_" + Date.now(),
      title: item.title,
      category: item.category || "website",
      categoryLabel: item.categoryLabel || "Website",
      description: item.description,
      image: item.image || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      link: item.link || "#",
      featured: true
    };
    this.portfolio.unshift(newItem);
    this.saveToStorage("webnexts_portfolio", this.portfolio);
    this.notify("PORTFOLIO_CHANGED", this.portfolio);
    return newItem;
  }

  updatePortfolioItem(id, updatedData) {
    const idx = this.portfolio.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.portfolio[idx] = { ...this.portfolio[idx], ...updatedData };
      this.saveToStorage("webnexts_portfolio", this.portfolio);
      this.notify("PORTFOLIO_CHANGED", this.portfolio);
    }
  }

  deletePortfolioItem(id) {
    this.portfolio = this.portfolio.filter(p => p.id !== id);
    this.saveToStorage("webnexts_portfolio", this.portfolio);
    this.notify("PORTFOLIO_CHANGED", this.portfolio);
  }
}

// Export global instance
window.webnextsStore = new DataStore();
