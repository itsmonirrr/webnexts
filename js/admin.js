/* ==========================================================================
   WEBNEXTS IT Agency - Admin Panel Application Logic
   Controls Admin Login, Sidebar Tabs, Portfolio CRUD, Content & Location Edits
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.initAdminPanelUI = initAdminPanelUI;
});

let isAdminAuthenticated = false;

function initAdminPanelUI() {
  const loginScreen = document.getElementById("admin-login-screen");
  const dashboardScreen = document.getElementById("admin-dashboard-screen");

  if (!isAdminAuthenticated) {
    if (loginScreen) loginScreen.style.display = "flex";
    if (dashboardScreen) dashboardScreen.style.display = "none";
    initLoginForm();
  } else {
    if (loginScreen) loginScreen.style.display = "none";
    if (dashboardScreen) dashboardScreen.style.display = "flex";
    initDashboardUI();
  }
}

/* --- Admin Login Form & Social Handlers --- */
function initLoginForm() {
  const loginForm = document.getElementById("admin-login-form");
  const btnGoogle = document.getElementById("btn-social-google");
  const btnFacebook = document.getElementById("btn-social-facebook");
  const btnDemoLogin = document.getElementById("btn-demo-login");

  if (loginForm) {
    loginForm.onsubmit = (e) => {
      e.preventDefault();
      const adminId = document.getElementById("login-admin-id").value;
      const pass = document.getElementById("login-password").value;

      if (!adminId || !pass) {
        window.showToast("Please enter Admin ID and Password.", "error");
        return;
      }

      // Successful simulated login
      authenticateAdmin("Admin User");
    };
  }

  if (btnGoogle) {
    btnGoogle.onclick = () => authenticateAdmin("Google User");
  }

  if (btnFacebook) {
    btnFacebook.onclick = () => authenticateAdmin("Facebook User");
  }

  if (btnDemoLogin) {
    btnDemoLogin.onclick = () => {
      document.getElementById("login-admin-id").value = "admin@webnexts.com";
      document.getElementById("login-password").value = "admin123";
      authenticateAdmin("Demo Admin");
    };
  }
}

function authenticateAdmin(userName) {
  isAdminAuthenticated = true;
  window.showToast(`Welcome back, ${userName}! Signed into WEBNEXTS Admin.`, "success");
  
  const loginScreen = document.getElementById("admin-login-screen");
  const dashboardScreen = document.getElementById("admin-dashboard-screen");

  if (loginScreen) loginScreen.style.display = "none";
  if (dashboardScreen) dashboardScreen.style.display = "flex";

  initDashboardUI();
}

window.adminLogout = function() {
  isAdminAuthenticated = false;
  window.showToast("Signed out of Admin Panel.", "success");
  initAdminPanelUI();
};

/* --- Dashboard UI & Navigation --- */
function initDashboardUI() {
  initSidebarTabs();
  initMobileSidebar();
  renderAdminPortfolioTable();
  populateFormFieldsFromStore();
  initFormListeners();
}

function initSidebarTabs() {
  const tabBtns = document.querySelectorAll(".nav-item-btn[data-tab]");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach(btn => {
    btn.onclick = () => {
      const targetTab = btn.dataset.tab;
      
      tabBtns.forEach(b => b.classList.remove("active"));
      tabPanels.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      const targetPanel = document.getElementById(`tab-${targetTab}`);
      if (targetPanel) {
        targetPanel.classList.add("active");
      }

      const topbarTitle = document.getElementById("topbar-title-text");
      if (topbarTitle) {
        topbarTitle.textContent = btn.querySelector("span")?.textContent || "Dashboard";
      }

      // Close mobile sidebar if open
      const sidebar = document.getElementById("admin-sidebar");
      if (sidebar) sidebar.classList.remove("open");
    };
  });
}

function initMobileSidebar() {
  const toggleBtn = document.getElementById("admin-sidebar-toggle");
  const sidebar = document.getElementById("admin-sidebar");
  if (!toggleBtn || !sidebar) return;

  let overlay = document.querySelector(".admin-sidebar-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "nav-backdrop admin-sidebar-overlay";
    document.body.appendChild(overlay);
  }

  function toggleSidebar(show) {
    if (show) {
      sidebar.classList.add("open");
      overlay.classList.add("active");
    } else {
      sidebar.classList.remove("open");
      overlay.classList.remove("active");
    }
  }

  toggleBtn.onclick = () => {
    const isOpen = sidebar.classList.contains("open");
    toggleSidebar(!isOpen);
  };

  overlay.onclick = () => toggleSidebar(false);
}

/* --- Populate Forms from Data Store --- */
function populateFormFieldsFromStore() {
  const store = window.webnextsStore;

  // Location input field (Required requirement)
  const locInput = document.getElementById("edit-location-input");
  if (locInput) locInput.value = store.content.agencyLocation;

  // Site Content fields
  const heroHeadInput = document.getElementById("edit-hero-headline");
  if (heroHeadInput) heroHeadInput.value = store.content.heroHeadline;

  const heroSubInput = document.getElementById("edit-hero-subheadline");
  if (heroSubInput) heroSubInput.value = store.content.heroSubheadline;

  const aboutTextInput = document.getElementById("edit-about-text");
  if (aboutTextInput) aboutTextInput.value = store.content.aboutText;

  // Logo Preview
  const logoPreview = document.getElementById("current-logo-preview");
  if (logoPreview) logoPreview.src = store.content.logoUrl;
}

/* --- Admin Event Listeners for Forms --- */
function initFormListeners() {
  const store = window.webnextsStore;

  // 1. Location Edit Form (Bound directly to #agency-location on public site)
  const locForm = document.getElementById("form-edit-location");
  if (locForm) {
    locForm.onsubmit = (e) => {
      e.preventDefault();
      const newLoc = document.getElementById("edit-location-input").value;
      if (!newLoc) {
        window.showToast("Location cannot be empty.", "error");
        return;
      }
      store.updateLocation(newLoc);
      window.showToast("Agency location updated successfully!", "success");
    };
  }

  // 2. Site Content Form
  const contentForm = document.getElementById("form-edit-content");
  if (contentForm) {
    contentForm.onsubmit = (e) => {
      e.preventDefault();
      const heroHead = document.getElementById("edit-hero-headline").value;
      const heroSub = document.getElementById("edit-hero-subheadline").value;
      const aboutText = document.getElementById("edit-about-text").value;

      store.updateContent("heroHeadline", heroHead);
      store.updateContent("heroSubheadline", heroSub);
      store.updateContent("aboutText", aboutText);

      window.showToast("Site content updated successfully!", "success");
    };
  }

  // 3. Logo Upload Simulator
  const logoInput = document.getElementById("logo-file-input");
  if (logoInput) {
    logoInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const logoDataUrl = event.target.result;
          store.updateLogo(logoDataUrl);
          document.getElementById("current-logo-preview").src = logoDataUrl;
          window.showToast("Logo updated successfully!", "success");
        };
        reader.readAsDataURL(file);
      }
    };
  }

  // 4. Account Settings Password Change Form
  const settingsForm = document.getElementById("form-account-settings");
  if (settingsForm) {
    settingsForm.onsubmit = (e) => {
      e.preventDefault();
      const currentPass = document.getElementById("account-current-pass").value;
      const newPass = document.getElementById("account-new-pass").value;
      const confirmPass = document.getElementById("account-confirm-pass").value;

      if (!currentPass || !newPass || !confirmPass) {
        window.showToast("Please fill in all password fields.", "error");
        return;
      }

      if (newPass !== confirmPass) {
        window.showToast("New password and confirm password do not match.", "error");
        return;
      }

      window.showToast("Admin password updated successfully!", "success");
      settingsForm.reset();
    };
  }
}

/* --- Manage Portfolio / Demos CRUD Table --- */
function renderAdminPortfolioTable() {
  const tbody = document.getElementById("admin-portfolio-tbody");
  if (!tbody) return;

  const items = window.webnextsStore.getPortfolio();

  if (items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-dim); padding: 2rem;">
          No portfolio projects found. Click "Add New Project" to create one.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = items.map(item => `
    <tr>
      <td>
        <img src="${item.image}" alt="${item.title}" class="table-img-thumb" onerror="this.src='https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'">
      </td>
      <td>
        <strong>${item.title}</strong>
      </td>
      <td>
        <span class="badge-tag badge-green">${item.categoryLabel}</span>
      </td>
      <td style="max-width: 280px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; color: var(--text-muted);">
        ${item.description}
      </td>
      <td>
        <div class="table-actions">
          <button onclick="openEditProjectModal('${item.id}')" class="btn-icon" title="Edit Project">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button onclick="deleteProject('${item.id}')" class="btn-icon delete" title="Delete Project">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

// Portfolio CRUD Modals & Handlers
let editingProjectId = null;

window.openAddProjectModal = function() {
  editingProjectId = null;
  document.getElementById("project-modal-title").textContent = "Add New Portfolio Demo Project";
  document.getElementById("form-project-crud").reset();
  document.getElementById("project-preview-img").style.display = "none";
  document.getElementById("admin-project-modal").classList.add("active");
};

window.openEditProjectModal = function(id) {
  const store = window.webnextsStore;
  const item = store.getPortfolio().find(p => p.id === id);
  if (!item) return;

  editingProjectId = id;
  document.getElementById("project-modal-title").textContent = "Edit Portfolio Demo Project";
  document.getElementById("proj-title").value = item.title;
  document.getElementById("proj-category").value = item.category;
  document.getElementById("proj-desc").value = item.description;
  document.getElementById("proj-link").value = item.link;
  
  const previewImg = document.getElementById("project-preview-img");
  previewImg.src = item.image;
  previewImg.style.display = "block";

  document.getElementById("admin-project-modal").classList.add("active");
};

window.closeProjectModal = function() {
  document.getElementById("admin-project-modal").classList.remove("active");
};

window.handleProjectImageSelect = function(input) {
  const file = input.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const previewImg = document.getElementById("project-preview-img");
      previewImg.src = e.target.result;
      previewImg.style.display = "block";
    };
    reader.readAsDataURL(file);
  }
};

window.saveProjectForm = function(e) {
  e.preventDefault();
  const store = window.webnextsStore;

  const title = document.getElementById("proj-title").value;
  const category = document.getElementById("proj-category").value;
  const description = document.getElementById("proj-desc").value;
  const link = document.getElementById("proj-link").value;
  const previewImgSrc = document.getElementById("project-preview-img").src;

  const catObj = {
    "website": "Website",
    "web-app": "Web App",
    "ecommerce": "E-Commerce",
    "dashboard": "Admin Panel"
  };

  if (!title || !description) {
    window.showToast("Please fill in project title and description.", "error");
    return;
  }

  const projectData = {
    title,
    category,
    categoryLabel: catObj[category] || "Website",
    description,
    link: link || "https://demo.webnexts.com",
    image: previewImgSrc && previewImgSrc.startsWith("data:") 
      ? previewImgSrc 
      : (previewImgSrc || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80")
  };

  if (editingProjectId) {
    store.updatePortfolioItem(editingProjectId, projectData);
    window.showToast("Portfolio project updated successfully!", "success");
  } else {
    store.addPortfolioItem(projectData);
    window.showToast("New portfolio project added!", "success");
  }

  closeProjectModal();
  renderAdminPortfolioTable();
};

window.deleteProject = function(id) {
  if (confirm("Are you sure you want to delete this project from the portfolio?")) {
    window.webnextsStore.deletePortfolioItem(id);
    renderAdminPortfolioTable();
    window.showToast("Project deleted.", "success");
  }
};
