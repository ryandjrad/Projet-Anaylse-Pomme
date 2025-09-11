// Initialize application
document.addEventListener("DOMContentLoaded", async () => {
  try {
    await authManager.init();
    if (!authManager.isAuthenticated()) {
      window.location.href = "login.html";
      return;
    }
  } catch (e) {
    console.error(e);
  }

  setTimeout(() => {
    const ls = document.getElementById("loadingScreen");
    if (ls) ls.classList.add("hidden");
  }, 2000);

  if (window.enhancedStorage && enhancedStorage.init) {
    await enhancedStorage.init();
  }

  if (
    authManager.hasPermission("advanced_analytics") &&
    window.analyticsDashboard
  ) {
    await analyticsDashboard.init();
  }

  console.log("🍎 AppleAnalyzer Pro initialisé avec succès !");
});

// Theme toggle
(function () {
  const btn = document.getElementById("themeToggle");
  if (btn) {
    const saved = localStorage.getItem("theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    btn.addEventListener("click", () => {
      const root = document.documentElement;
      const isDark = root.getAttribute("data-theme") === "dark";
      root.setAttribute("data-theme", isDark ? "light" : "dark");
      localStorage.setItem("theme", isDark ? "light" : "dark");
    });
  }
})();

// Global functions
window.toggleUserMenu = function toggleUserMenu() {
  const dropdown = document.getElementById("userDropdown");
  if (dropdown) dropdown.classList.toggle("active");
};

window.closeUpgradeModal = function closeUpgradeModal() {
  const m = document.getElementById("upgradeModal");
  if (m) m.classList.remove("active");
};

window.showProfile = function showProfile() {
  console.log("Profile modal");
};

window.showSettings = function showSettings() {
  console.log("Settings modal");
};

window.exportResult = function exportResult() {
  console.log("Export result");
};

window.clearBatch = function clearBatch() {
  if (window.batchAnalyzer) batchAnalyzer.clearBatch();
  const pv = document.getElementById("batchPreview");
  if (pv) pv.style.display = "none";
};

window.generateQualityReport = function generateQualityReport() {
  console.log("Generate quality report");
};

window.generateCommercialReport = function generateCommercialReport() {
  console.log("Generate commercial report");
};

window.generateTrendReport = function generateTrendReport() {
  console.log("Generate trend report");
};

// Close dropdowns when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest(".user-menu")) {
    const dd = document.getElementById("userDropdown");
    if (dd) dd.classList.remove("active");
  }
});
