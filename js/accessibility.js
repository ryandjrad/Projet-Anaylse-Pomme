// Système d'accessibilité WCAG AAA pour AppleAnalyzer Pro
class AccessibilityManager {
  constructor() {
    this.focusableElements =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    this.focusTrapStack = [];
    this.announcer = null;
    this.keyboardNavigation = true;
    this.reducedMotion = false;

    this.init();
  }

  init() {
    this.createAnnouncer();
    this.setupKeyboardNavigation();
    this.setupReducedMotion();
    this.setupFocusManagement();
    this.setupARIALabels();
    this.setupLiveRegions();
    this.setupColorContrast();
    this.setupScreenReaderSupport();
  }

  // Créer un annonceur pour les changements dynamiques
  createAnnouncer() {
    this.announcer = document.createElement("div");
    this.announcer.setAttribute("aria-live", "polite");
    this.announcer.setAttribute("aria-atomic", "true");
    this.announcer.className = "sr-only";
    this.announcer.style.cssText = `
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      padding: 0 !important;
      margin: -1px !important;
      overflow: hidden !important;
      clip: rect(0, 0, 0, 0) !important;
      white-space: nowrap !important;
      border: 0 !important;
    `;
    document.body.appendChild(this.announcer);
  }

  // Annoncer un message aux lecteurs d'écran
  announce(message, priority = "polite") {
    if (!this.announcer) return;

    this.announcer.setAttribute("aria-live", priority);
    this.announcer.textContent = message;

    // Réinitialiser après l'annonce
    setTimeout(() => {
      this.announcer.textContent = "";
    }, 1000);
  }

  // Configuration de la navigation clavier
  setupKeyboardNavigation() {
    document.addEventListener("keydown", (e) => {
      if (!this.keyboardNavigation) return;

      // Gestion des raccourcis clavier
      this.handleKeyboardShortcuts(e);

      // Navigation par tabulation améliorée
      this.handleTabNavigation(e);

      // Navigation par flèches dans les composants
      this.handleArrowNavigation(e);
    });
  }

  // Gestion des raccourcis clavier
  handleKeyboardShortcuts(e) {
    const { key, ctrlKey, altKey, metaKey } = e;

    // Ctrl/Cmd + K : Focus sur la recherche
    if ((ctrlKey || metaKey) && key === "k") {
      e.preventDefault();
      this.focusElement("[data-search]");
    }

    // Échap : Fermer les modales
    if (key === "Escape") {
      this.closeModals();
    }

    // Alt + M : Menu principal
    if (altKey && key === "m") {
      e.preventDefault();
      this.focusElement("[data-menu]");
    }

    // Alt + H : Aide
    if (altKey && key === "h") {
      e.preventDefault();
      this.showHelp();
    }
  }

  // Navigation par tabulation améliorée
  handleTabNavigation(e) {
    if (e.key !== "Tab") return;

    const focusableElements = this.getFocusableElements();
    const currentIndex = focusableElements.indexOf(document.activeElement);

    if (e.shiftKey) {
      // Tab arrière
      if (currentIndex <= 0) {
        e.preventDefault();
        focusableElements[focusableElements.length - 1].focus();
      }
    } else {
      // Tab avant
      if (currentIndex >= focusableElements.length - 1) {
        e.preventDefault();
        focusableElements[0].focus();
      }
    }
  }

  // Navigation par flèches
  handleArrowNavigation(e) {
    const { key } = e;
    const activeElement = document.activeElement;

    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key))
      return;

    // Navigation dans les menus
    if (activeElement.closest('[role="menu"]')) {
      this.handleMenuArrowNavigation(e);
    }

    // Navigation dans les grilles
    if (activeElement.closest('[role="grid"]')) {
      this.handleGridArrowNavigation(e);
    }
  }

  // Navigation dans les menus
  handleMenuArrowNavigation(e) {
    const menu = document.activeElement.closest('[role="menu"]');
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    const currentIndex = items.indexOf(document.activeElement);

    e.preventDefault();

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      const nextIndex = (currentIndex + 1) % items.length;
      items[nextIndex].focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      const prevIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      items[prevIndex].focus();
    }
  }

  // Navigation dans les grilles
  handleGridArrowNavigation(e) {
    const grid = document.activeElement.closest('[role="grid"]');
    const cells = Array.from(grid.querySelectorAll('[role="gridcell"]'));
    const currentIndex = cells.indexOf(document.activeElement);
    const columns = parseInt(grid.getAttribute("data-columns") || "1");

    e.preventDefault();

    let targetIndex = currentIndex;

    switch (e.key) {
      case "ArrowRight":
        targetIndex = Math.min(currentIndex + 1, cells.length - 1);
        break;
      case "ArrowLeft":
        targetIndex = Math.max(currentIndex - 1, 0);
        break;
      case "ArrowDown":
        targetIndex = Math.min(currentIndex + columns, cells.length - 1);
        break;
      case "ArrowUp":
        targetIndex = Math.max(currentIndex - columns, 0);
        break;
    }

    if (targetIndex !== currentIndex) {
      cells[targetIndex].focus();
    }
  }

  // Obtenir tous les éléments focusables
  getFocusableElements() {
    return Array.from(document.querySelectorAll(this.focusableElements)).filter(
      (el) => !el.disabled && !el.hidden && this.isVisible(el)
    );
  }

  // Vérifier si un élément est visible
  isVisible(element) {
    const style = window.getComputedStyle(element);
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.opacity !== "0" &&
      element.offsetWidth > 0 &&
      element.offsetHeight > 0
    );
  }

  // Focus sur un élément
  focusElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.focus();
      this.announce(`Focus sur ${this.getElementDescription(element)}`);
    }
  }

  // Obtenir la description d'un élément
  getElementDescription(element) {
    const label =
      element.getAttribute("aria-label") ||
      element.getAttribute("title") ||
      element.textContent?.trim() ||
      element.getAttribute("placeholder") ||
      element.tagName.toLowerCase();
    return label;
  }

  // Configuration du mode de mouvement réduit
  setupReducedMotion() {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reducedMotion = mediaQuery.matches;

    mediaQuery.addEventListener("change", (e) => {
      this.reducedMotion = e.matches;
      this.applyReducedMotion();
    });

    this.applyReducedMotion();
  }

  // Appliquer le mode de mouvement réduit
  applyReducedMotion() {
    const style = document.createElement("style");
    style.id = "reduced-motion";

    if (this.reducedMotion) {
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      `;
    }

    const existing = document.getElementById("reduced-motion");
    if (existing) existing.remove();

    document.head.appendChild(style);
  }

  // Configuration de la gestion du focus
  setupFocusManagement() {
    // Gestion du focus dans les modales
    document.addEventListener("modal:open", (e) => {
      this.trapFocus(e.detail.element);
    });

    document.addEventListener("modal:close", () => {
      this.releaseFocus();
    });

    // Indicateur de focus visible
    this.setupFocusIndicator();
  }

  // Piéger le focus dans une modale
  trapFocus(container) {
    const focusableElements = this.getFocusableElements().filter((el) =>
      container.contains(el)
    );

    if (focusableElements.length === 0) return;

    this.focusTrapStack.push({
      container,
      firstElement: focusableElements[0],
      lastElement: focusableElements[focusableElements.length - 1],
    });

    // Focus sur le premier élément
    focusableElements[0].focus();

    // Gérer la navigation dans le piège
    container.addEventListener("keydown", this.handleFocusTrap.bind(this));
  }

  // Gestion du piège de focus
  handleFocusTrap(e) {
    const trap = this.focusTrapStack[this.focusTrapStack.length - 1];
    if (!trap) return;

    if (e.key === "Tab") {
      if (e.shiftKey) {
        if (document.activeElement === trap.firstElement) {
          e.preventDefault();
          trap.lastElement.focus();
        }
      } else {
        if (document.activeElement === trap.lastElement) {
          e.preventDefault();
          trap.firstElement.focus();
        }
      }
    }
  }

  // Libérer le focus
  releaseFocus() {
    this.focusTrapStack.pop();
  }

  // Indicateur de focus visible
  setupFocusIndicator() {
    const style = document.createElement("style");
    style.textContent = `
      *:focus {
        outline: 2px solid #0066cc !important;
        outline-offset: 2px !important;
      }
      
      *:focus:not(:focus-visible) {
        outline: none !important;
      }
      
      *:focus-visible {
        outline: 2px solid #0066cc !important;
        outline-offset: 2px !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Configuration des labels ARIA
  setupARIALabels() {
    // Labels pour les boutons sans texte
    document
      .querySelectorAll("button:not([aria-label]):empty")
      .forEach((button) => {
        const icon = button.querySelector("i, svg, img");
        if (icon) {
          const iconClass = icon.className;
          const label = this.getIconLabel(iconClass);
          if (label) {
            button.setAttribute("aria-label", label);
          }
        }
      });

    // Labels pour les inputs
    document.querySelectorAll("input:not([aria-label])").forEach((input) => {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label) {
        input.setAttribute("aria-label", label.textContent);
      }
    });

    // Rôles pour les éléments interactifs
    document.querySelectorAll("[data-action]").forEach((element) => {
      if (!element.getAttribute("role")) {
        element.setAttribute("role", "button");
      }
    });
  }

  // Obtenir le label d'une icône
  getIconLabel(iconClass) {
    const iconLabels = {
      "fa-upload": "Télécharger",
      "fa-download": "Télécharger",
      "fa-save": "Sauvegarder",
      "fa-edit": "Modifier",
      "fa-delete": "Supprimer",
      "fa-close": "Fermer",
      "fa-menu": "Menu",
      "fa-search": "Rechercher",
      "fa-settings": "Paramètres",
      "fa-help": "Aide",
    };

    for (const [className, label] of Object.entries(iconLabels)) {
      if (iconClass.includes(className)) {
        return label;
      }
    }

    return null;
  }

  // Configuration des régions live
  setupLiveRegions() {
    // Région pour les notifications
    const notificationRegion = document.createElement("div");
    notificationRegion.setAttribute("aria-live", "polite");
    notificationRegion.setAttribute("aria-atomic", "true");
    notificationRegion.className = "sr-only";
    notificationRegion.id = "notification-region";
    document.body.appendChild(notificationRegion);

    // Région pour les mises à jour de statut
    const statusRegion = document.createElement("div");
    statusRegion.setAttribute("aria-live", "assertive");
    statusRegion.setAttribute("aria-atomic", "true");
    statusRegion.className = "sr-only";
    statusRegion.id = "status-region";
    document.body.appendChild(statusRegion);
  }

  // Configuration du contraste des couleurs
  setupColorContrast() {
    // Vérifier et ajuster les contrastes
    this.checkColorContrast();

    // Mode sombre pour améliorer le contraste
    this.setupDarkModeToggle();
  }

  // Vérifier le contraste des couleurs
  checkColorContrast() {
    const elements = document.querySelectorAll(
      "button, a, input, select, textarea"
    );

    elements.forEach((element) => {
      const style = window.getComputedStyle(element);
      const backgroundColor = this.getBackgroundColor(element);
      const textColor = style.color;

      const contrast = this.calculateContrast(backgroundColor, textColor);

      if (contrast < 4.5) {
        console.warn("Contraste insuffisant:", element, contrast);
        element.style.border = "2px solid #ff0000";
      }
    });
  }

  // Obtenir la couleur de fond d'un élément
  getBackgroundColor(element) {
    const style = window.getComputedStyle(element);
    let bgColor = style.backgroundColor;

    if (bgColor === "rgba(0, 0, 0, 0)" || bgColor === "transparent") {
      const parent = element.parentElement;
      if (parent) {
        return this.getBackgroundColor(parent);
      }
    }

    return bgColor || "#ffffff";
  }

  // Calculer le contraste entre deux couleurs
  calculateContrast(color1, color2) {
    const rgb1 = this.hexToRgb(color1);
    const rgb2 = this.hexToRgb(color2);

    const lum1 = this.getLuminance(rgb1);
    const lum2 = this.getLuminance(rgb2);

    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);

    return (brightest + 0.05) / (darkest + 0.05);
  }

  // Convertir hex en RGB
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  }

  // Obtenir la luminance d'une couleur RGB
  getLuminance(rgb) {
    const { r, g, b } = rgb;
    const [rs, gs, bs] = [r, g, b].map((c) => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  // Configuration du mode sombre
  setupDarkModeToggle() {
    const toggle = document.createElement("button");
    toggle.setAttribute("aria-label", "Basculer le mode sombre");
    toggle.innerHTML = "🌙";
    toggle.className = "accessibility-toggle";
    toggle.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1000;
      background: #333;
      color: white;
      border: none;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      cursor: pointer;
      font-size: 20px;
    `;

    toggle.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      this.announce(
        document.body.classList.contains("dark-mode")
          ? "Mode sombre activé"
          : "Mode clair activé"
      );
    });

    document.body.appendChild(toggle);
  }

  // Configuration du support des lecteurs d'écran
  setupScreenReaderSupport() {
    // Ajouter des descriptions pour les images
    document.querySelectorAll("img:not([alt])").forEach((img) => {
      img.setAttribute("alt", "Image");
    });

    // Ajouter des descriptions pour les graphiques
    document.querySelectorAll("canvas, svg").forEach((element) => {
      if (
        !element.getAttribute("aria-label") &&
        !element.getAttribute("title")
      ) {
        element.setAttribute("aria-label", "Graphique");
      }
    });

    // Ajouter des descriptions pour les boutons d'action
    document.querySelectorAll("[data-action]").forEach((button) => {
      if (!button.getAttribute("aria-label")) {
        const action = button.getAttribute("data-action");
        const label = this.getActionLabel(action);
        if (label) {
          button.setAttribute("aria-label", label);
        }
      }
    });
  }

  // Obtenir le label d'une action
  getActionLabel(action) {
    const actionLabels = {
      analyze: "Analyser",
      export: "Exporter",
      import: "Importer",
      save: "Sauvegarder",
      delete: "Supprimer",
      edit: "Modifier",
      close: "Fermer",
      open: "Ouvrir",
      toggle: "Basculer",
    };

    return actionLabels[action] || action;
  }

  // Fermer les modales
  closeModals() {
    document.querySelectorAll(".modal.active").forEach((modal) => {
      modal.classList.remove("active");
      this.announce("Modale fermée");
    });
  }

  // Afficher l'aide
  showHelp() {
    const helpModal = document.createElement("div");
    helpModal.className = "modal active";
    helpModal.innerHTML = `
      <div class="modal-content">
        <h2>Raccourcis clavier</h2>
        <ul>
          <li><kbd>Ctrl/Cmd + K</kbd> : Focus sur la recherche</li>
          <li><kbd>Échap</kbd> : Fermer les modales</li>
          <li><kbd>Alt + M</kbd> : Menu principal</li>
          <li><kbd>Alt + H</kbd> : Afficher cette aide</li>
          <li><kbd>Tab</kbd> : Navigation suivante</li>
          <li><kbd>Shift + Tab</kbd> : Navigation précédente</li>
        </ul>
        <button onclick="this.closest('.modal').remove()">Fermer</button>
      </div>
    `;

    document.body.appendChild(helpModal);
    this.trapFocus(helpModal);
    this.announce("Aide ouverte");
  }

  // Activer/désactiver la navigation clavier
  toggleKeyboardNavigation() {
    this.keyboardNavigation = !this.keyboardNavigation;
    this.announce(
      this.keyboardNavigation
        ? "Navigation clavier activée"
        : "Navigation clavier désactivée"
    );
  }

  // Obtenir l'état de l'accessibilité
  getAccessibilityState() {
    return {
      keyboardNavigation: this.keyboardNavigation,
      reducedMotion: this.reducedMotion,
      focusTrapActive: this.focusTrapStack.length > 0,
      hasAnnouncer: !!this.announcer,
    };
  }
}

// Instance globale
window.accessibility = new AccessibilityManager();
