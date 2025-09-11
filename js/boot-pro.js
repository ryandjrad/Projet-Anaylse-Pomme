// Bootstrap Pro: imports, lazy loading, event binding, SW registration

import "./enhanced-storage.js";
import "./auth-manager.js";
import "./ai-engine.js";
import "./advanced-apple-analyzer.js";
import "./batch-analyzer.js";
import "./app-pro.js";
import "./worker-client.js";
import "./analytics-dashboard.js";
import { loadTF, loadXLSX, loadJsPDF, loadChartJS } from "./lazy-modules.js";

// Lazy load triggers
document.addEventListener("DOMContentLoaded", () => {
  const analyzeBtn = document.getElementById("analyzeBtn");
  if (analyzeBtn) {
    analyzeBtn.addEventListener(
      "click",
      async () => {
        try {
          await loadTF();
        } catch {}
      },
      { once: true }
    );
  }

  document.addEventListener("click", async (e) => {
    const el = e.target.closest('[data-action="import-excel"]');
    if (el) {
      await loadXLSX();
    }
  });

  document.addEventListener("click", async (e) => {
    const el = e.target.closest(
      '[data-action="export-result"], [data-action="export-pdf"], .result-actions .btn.btn-secondary'
    );
    if (el && /export/i.test(el.textContent || "export")) {
      await loadJsPDF();
    }
  });

  const navMenu = document.getElementById("navMenu");
  if (navMenu) {
    navMenu.addEventListener("click", async (e) => {
      const item = e.target.closest('.nav-item[data-page="dashboard"]');
      if (item) {
        await loadChartJS();
      }
    });
  }

  // Replace inline handlers by delegated events
  document.addEventListener("click", (e) => {
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.getAttribute("data-action");
    switch (action) {
      case "toggle-user-menu":
        if (window.toggleUserMenu) window.toggleUserMenu();
        break;
      case "show-profile":
        if (window.showProfile) window.showProfile();
        break;
      case "upgrade-modal":
        if (window.authManager?.showUpgradeModal)
          authManager.showUpgradeModal();
        break;
      case "show-settings":
        if (window.showSettings) window.showSettings();
        break;
      case "logout":
        if (window.authManager?.logout) authManager.logout();
        break;
      case "auth-login":
        if (window.authManager?.showAuthModal)
          authManager.showAuthModal("login");
        break;
      case "auth-register":
        if (window.authManager?.showAuthModal)
          authManager.showAuthModal("register");
        break;
      case "export-result":
        if (window.exportResult) window.exportResult();
        break;
      case "clear-batch":
        if (window.clearBatch) window.clearBatch();
        break;
      case "report-quality":
        if (window.generateQualityReport) window.generateQualityReport();
        break;
      case "report-commercial":
        if (window.generateCommercialReport) window.generateCommercialReport();
        break;
      case "report-trend":
        if (window.generateTrendReport) window.generateTrendReport();
        break;
      case "auth-tab-login":
        if (window.authManager?.switchAuthMode)
          authManager.switchAuthMode("login");
        break;
      case "auth-tab-register":
        if (window.authManager?.switchAuthMode)
          authManager.switchAuthMode("register");
        break;
      case "auth-close":
        if (window.authManager?.hideAuthModal) authManager.hideAuthModal();
        break;
      case "upgrade-close":
        if (window.closeUpgradeModal) window.closeUpgradeModal();
        break;
    }
  });
});

// Service worker registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        if (reg && reg.update) reg.update();
      })
      .catch(console.error);
  });
}
