// ==========================================================================
// Website Laporan Magang - Shared & Page-Specific Scripts
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileNav();
  initScrollReveal();
  initBackToTop();
  initActivityFilter();
  initDailyActivityModal();
  initGalleryFilter();
  initProjectLightbox();
  initSidebarPreviewTabs();
  initPrintButtons();
});

// 1. Dark / Light Theme Toggle with localStorage
function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const saved = localStorage.getItem("laporan_theme");

  if (saved === "dark") {
    root.setAttribute("data-theme", "dark");
  }

  const updateIcon = () => {
    if (!toggleBtn) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    toggleBtn.textContent = isDark ? "☀️" : "🌙";
    toggleBtn.setAttribute(
      "aria-label",
      isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"
    );
  };

  updateIcon();

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      if (isDark) {
        root.removeAttribute("data-theme");
        localStorage.setItem("laporan_theme", "light");
      } else {
        root.setAttribute("data-theme", "dark");
        localStorage.setItem("laporan_theme", "dark");
      }
      updateIcon();
    });
  }
}

// 2. Responsive Mobile Navigation Drawer
function initMobileNav() {
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.textContent = isOpen ? "✕" : "☰";
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.textContent = "☰";
    });
  });
}

// 3. Scroll Reveal Animation
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  elements.forEach((el) => observer.observe(el));
}

// 4. Back-to-top Button
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 320) {
      btn.classList.add("show");
    } else {
      btn.classList.remove("show");
    }
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// 5. Kegiatan Magang: Filter by Month/Division & Search (Timeline + Daily Table)
function initActivityFilter() {
  const filterBtns = document.querySelectorAll("[data-filter]");
  const searchInput = document.getElementById("activitySearch");
  const items = document.querySelectorAll(".timeline-item, .daily-row");
  const emptyState = document.getElementById("activityEmpty");
  const countEl = document.getElementById("dailyCount");

  if (!items.length) return;

  let activeFilter = "all";
  let query = "";

  const applyFilter = () => {
    let visibleDaily = 0;
    let visibleTimeline = 0;

    items.forEach((item) => {
      const category = item.getAttribute("data-category") || "";
      const text = item.textContent.toLowerCase();
      const matchFilter =
        activeFilter === "all" || category.split(" ").includes(activeFilter);
      const matchQuery = !query || text.includes(query);

      if (matchFilter && matchQuery) {
        item.style.display = "";
        if (item.classList.contains("daily-row")) visibleDaily++;
        if (item.classList.contains("timeline-item")) visibleTimeline++;
      } else {
        item.style.display = "none";
      }
    });

    if (countEl) {
      countEl.textContent = `Menampilkan ${visibleDaily} entri kegiatan`;
    }

    if (emptyState) {
      const totalVisible = visibleDaily + visibleTimeline;
      emptyState.style.display = totalVisible === 0 ? "block" : "none";
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      applyFilter();
    });
  }

  applyFilter();
}

// 5b. Daily Activity Detail Modal
function initDailyActivityModal() {
  const modal = document.getElementById("activityModal");
  const rows = document.querySelectorAll(".daily-row");
  if (!modal || !rows.length) return;

  const titleEl = document.getElementById("activityModalTitle");
  const dateEl = document.getElementById("activityModalDate");
  const descEl = document.getElementById("activityModalDesc");
  const resultEl = document.getElementById("activityModalResult");
  const closeBtn = document.getElementById("activityModalClose");

  rows.forEach((row) => {
    row.addEventListener("click", () => {
      const cells = row.querySelectorAll("td");
      if (cells.length < 5) return;
      dateEl.textContent = `${cells[1].textContent.trim()}, ${cells[0].textContent.trim()}`;
      titleEl.textContent = cells[2].textContent.trim();
      descEl.textContent = cells[3].textContent.trim();
      resultEl.textContent = cells[4].textContent.trim();
      modal.classList.add("open");
    });
  });

  const closeModal = () => modal.classList.remove("open");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// 5c. Dokumentasi Gallery Category Filter
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll("[data-gallery-filter]");
  const cards = document.querySelectorAll(".gallery-item");
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.getAttribute("data-gallery-filter") || "all";

      cards.forEach((card) => {
        const cat = card.getAttribute("data-gallery-category") || "";
        if (target === "all" || cat.split(" ").includes(target)) {
          card.style.display = "";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

// 8. Print / Export PDF Button
function initPrintButtons() {
  document.querySelectorAll("[data-print]").forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });
}

// 6. Hasil Pekerjaan: Screenshot Lightbox Modal
function initProjectLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const closeBtn = document.getElementById("lightboxClose");
  const cards = document.querySelectorAll(".screenshot-card");

  if (!lightbox || !cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const title = card.querySelector("h4");
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxTitle.textContent = title
        ? title.textContent
        : card.getAttribute("data-title") || img.alt || "Pratinjau";
      lightbox.classList.add("open");
    });
  });

  const closeModal = () => lightbox.classList.remove("open");

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// 7. Hasil Pekerjaan: Interactive Sidebar Feature Switcher
function initSidebarPreviewTabs() {
  const tabBtns = document.querySelectorAll("[data-tab-target]");
  const tabPanels = document.querySelectorAll("[data-tab-panel]");
  if (!tabBtns.length || !tabPanels.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab-target");
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      tabPanels.forEach((panel) => {
        if (panel.getAttribute("data-tab-panel") === target) {
          panel.style.display = "block";
        } else {
          panel.style.display = "none";
        }
      });
    });
  });
}
