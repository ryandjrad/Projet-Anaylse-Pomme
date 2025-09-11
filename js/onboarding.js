// Système d'onboarding interactif et tooltips contextuels
class OnboardingManager {
  constructor() {
    this.tours = new Map();
    this.currentTour = null;
    this.tourStep = 0;
    this.tooltips = new Map();
    this.overlay = null;
    this.tourElement = null;
    this.isFirstVisit = this.checkFirstVisit();

    this.init();
  }

  init() {
    this.createOverlay();
    this.setupEventListeners();
    this.loadUserPreferences();

    if (this.isFirstVisit) {
      this.startWelcomeTour();
    }
  }

  // Vérifier si c'est la première visite
  checkFirstVisit() {
    const hasVisited = localStorage.getItem("appleAnalyzer_visited");
    if (!hasVisited) {
      localStorage.setItem("appleAnalyzer_visited", "true");
      return true;
    }
    return false;
  }

  // Créer l'overlay pour les tours
  createOverlay() {
    this.overlay = document.createElement("div");
    this.overlay.className = "onboarding-overlay";
    this.overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      z-index: 9998;
      display: none;
      pointer-events: none;
    `;
    document.body.appendChild(this.overlay);
  }

  // Configuration des écouteurs d'événements
  setupEventListeners() {
    // Fermer avec Échap
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.currentTour) {
        this.endTour();
      }
    });

    // Clic sur l'overlay pour fermer
    this.overlay.addEventListener("click", () => {
      if (this.currentTour) {
        this.endTour();
      }
    });
  }

  // Charger les préférences utilisateur
  loadUserPreferences() {
    const prefs = localStorage.getItem("appleAnalyzer_onboarding_prefs");
    if (prefs) {
      this.preferences = JSON.parse(prefs);
    } else {
      this.preferences = {
        skipTours: false,
        showTooltips: true,
        completedTours: [],
      };
    }
  }

  // Sauvegarder les préférences
  savePreferences() {
    localStorage.setItem(
      "appleAnalyzer_onboarding_prefs",
      JSON.stringify(this.preferences)
    );
  }

  // Démarrer le tour de bienvenue
  startWelcomeTour() {
    const tour = {
      id: "welcome",
      name: "Bienvenue dans AppleAnalyzer Pro",
      steps: [
        {
          target: '[data-tour="welcome"]',
          title: "Bienvenue !",
          content: "Découvrez les fonctionnalités avancées d'AppleAnalyzer Pro",
          position: "center",
        },
        {
          target: '[data-tour="upload"]',
          title: "Téléchargement d'images",
          content:
            "Cliquez ici pour télécharger vos images de pommes à analyser",
          position: "bottom",
        },
        {
          target: '[data-tour="analyze"]',
          title: "Analyse IA",
          content:
            "Utilisez l'intelligence artificielle pour analyser vos pommes",
          position: "top",
        },
        {
          target: '[data-tour="results"]',
          title: "Résultats détaillés",
          content:
            "Consultez les résultats de l'analyse avec des métriques précises",
          position: "left",
        },
        {
          target: '[data-tour="export"]',
          title: "Export des données",
          content: "Exportez vos résultats en PDF, Excel ou autres formats",
          position: "right",
        },
      ],
    };

    this.startTour(tour);
  }

  // Démarrer un tour
  startTour(tour) {
    if (this.preferences.skipTours) return;

    this.currentTour = tour;
    this.tourStep = 0;

    this.overlay.style.display = "block";
    this.showTourStep();

    // Marquer comme en cours
    this.preferences.completedTours = this.preferences.completedTours.filter(
      (id) => id !== tour.id
    );
    this.savePreferences();
  }

  // Afficher l'étape du tour
  showTourStep() {
    if (!this.currentTour || this.tourStep >= this.currentTour.steps.length) {
      this.endTour();
      return;
    }

    const step = this.currentTour.steps[this.tourStep];
    const target = document.querySelector(step.target);

    if (!target) {
      this.nextStep();
      return;
    }

    // Créer l'élément du tour
    this.createTourElement(step, target);

    // Positionner l'élément
    this.positionTourElement(target, step.position);

    // Mettre en surbrillance la cible
    this.highlightTarget(target);
  }

  // Créer l'élément du tour
  createTourElement(step, target) {
    if (this.tourElement) {
      this.tourElement.remove();
    }

    this.tourElement = document.createElement("div");
    this.tourElement.className = "tour-element";
    this.tourElement.innerHTML = `
      <div class="tour-content">
        <div class="tour-header">
          <h3>${step.title}</h3>
          <button class="tour-close" aria-label="Fermer le tour">×</button>
        </div>
        <div class="tour-body">
          <p>${step.content}</p>
        </div>
        <div class="tour-footer">
          <div class="tour-progress">
            ${this.tourStep + 1} / ${this.currentTour.steps.length}
          </div>
          <div class="tour-actions">
            <button class="tour-skip">Passer le tour</button>
            <button class="tour-prev" ${this.tourStep === 0 ? "disabled" : ""}>
              Précédent
            </button>
            <button class="tour-next">
              ${
                this.tourStep === this.currentTour.steps.length - 1
                  ? "Terminer"
                  : "Suivant"
              }
            </button>
          </div>
        </div>
      </div>
      <div class="tour-arrow"></div>
    `;

    this.tourElement.style.cssText = `
      position: absolute;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      z-index: 9999;
      max-width: 300px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    // Événements
    this.tourElement
      .querySelector(".tour-close")
      .addEventListener("click", () => {
        this.endTour();
      });

    this.tourElement
      .querySelector(".tour-skip")
      .addEventListener("click", () => {
        this.skipTour();
      });

    this.tourElement
      .querySelector(".tour-prev")
      .addEventListener("click", () => {
        this.prevStep();
      });

    this.tourElement
      .querySelector(".tour-next")
      .addEventListener("click", () => {
        this.nextStep();
      });

    document.body.appendChild(this.tourElement);
  }

  // Positionner l'élément du tour
  positionTourElement(target, position) {
    const targetRect = target.getBoundingClientRect();
    const tourRect = this.tourElement.getBoundingClientRect();
    const padding = 20;

    let top, left;

    switch (position) {
      case "top":
        top = targetRect.top - tourRect.height - padding;
        left = targetRect.left + (targetRect.width - tourRect.width) / 2;
        break;
      case "bottom":
        top = targetRect.bottom + padding;
        left = targetRect.left + (targetRect.width - tourRect.width) / 2;
        break;
      case "left":
        top = targetRect.top + (targetRect.height - tourRect.height) / 2;
        left = targetRect.left - tourRect.width - padding;
        break;
      case "right":
        top = targetRect.top + (targetRect.height - tourRect.height) / 2;
        left = targetRect.right + padding;
        break;
      case "center":
        top = window.innerHeight / 2 - tourRect.height / 2;
        left = window.innerWidth / 2 - tourRect.width / 2;
        break;
      default:
        top = targetRect.bottom + padding;
        left = targetRect.left;
    }

    // Ajuster si hors écran
    if (top < 0) top = padding;
    if (left < 0) left = padding;
    if (top + tourRect.height > window.innerHeight) {
      top = window.innerHeight - tourRect.height - padding;
    }
    if (left + tourRect.width > window.innerWidth) {
      left = window.innerWidth - tourRect.width - padding;
    }

    this.tourElement.style.top = `${top}px`;
    this.tourElement.style.left = `${left}px`;
  }

  // Mettre en surbrillance la cible
  highlightTarget(target) {
    const rect = target.getBoundingClientRect();
    const highlight = document.createElement("div");
    highlight.className = "tour-highlight";
    highlight.style.cssText = `
      position: fixed;
      top: ${rect.top - 4}px;
      left: ${rect.left - 4}px;
      width: ${rect.width + 8}px;
      height: ${rect.height + 8}px;
      border: 2px solid #0066cc;
      border-radius: 4px;
      background: rgba(0, 102, 204, 0.1);
      z-index: 9997;
      pointer-events: none;
    `;

    document.body.appendChild(highlight);

    // Supprimer l'ancienne surbrillance
    const oldHighlight = document.querySelector(".tour-highlight");
    if (oldHighlight) oldHighlight.remove();
  }

  // Étape suivante
  nextStep() {
    this.tourStep++;
    this.showTourStep();
  }

  // Étape précédente
  prevStep() {
    if (this.tourStep > 0) {
      this.tourStep--;
      this.showTourStep();
    }
  }

  // Passer le tour
  skipTour() {
    this.preferences.skipTours = true;
    this.savePreferences();
    this.endTour();
  }

  // Terminer le tour
  endTour() {
    if (this.currentTour) {
      this.preferences.completedTours.push(this.currentTour.id);
      this.savePreferences();
    }

    this.currentTour = null;
    this.tourStep = 0;

    if (this.tourElement) {
      this.tourElement.remove();
      this.tourElement = null;
    }

    if (this.overlay) {
      this.overlay.style.display = "none";
    }

    // Supprimer les surbrillances
    document.querySelectorAll(".tour-highlight").forEach((el) => el.remove());

    // Annoncer la fin du tour
    if (window.accessibility) {
      window.accessibility.announce("Tour terminé");
    }
  }

  // Créer un tooltip contextuel
  createTooltip(element, content, options = {}) {
    const tooltip = {
      element,
      content,
      options: {
        position: "top",
        delay: 500,
        duration: 300,
        ...options,
      },
      timeout: null,
      tooltipElement: null,
    };

    this.tooltips.set(element, tooltip);

    // Événements
    element.addEventListener("mouseenter", () => {
      this.showTooltip(tooltip);
    });

    element.addEventListener("mouseleave", () => {
      this.hideTooltip(tooltip);
    });

    element.addEventListener("focus", () => {
      this.showTooltip(tooltip);
    });

    element.addEventListener("blur", () => {
      this.hideTooltip(tooltip);
    });
  }

  // Afficher un tooltip
  showTooltip(tooltip) {
    if (!this.preferences.showTooltips) return;

    clearTimeout(tooltip.timeout);

    tooltip.timeout = setTimeout(() => {
      this.createTooltipElement(tooltip);
    }, tooltip.options.delay);
  }

  // Masquer un tooltip
  hideTooltip(tooltip) {
    clearTimeout(tooltip.timeout);

    if (tooltip.tooltipElement) {
      tooltip.tooltipElement.remove();
      tooltip.tooltipElement = null;
    }
  }

  // Créer l'élément tooltip
  createTooltipElement(tooltip) {
    if (tooltip.tooltipElement) return;

    tooltip.tooltipElement = document.createElement("div");
    tooltip.tooltipElement.className = "tooltip";
    tooltip.tooltipElement.textContent = tooltip.content;
    tooltip.tooltipElement.style.cssText = `
      position: absolute;
      background: #333;
      color: white;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
      z-index: 10000;
      pointer-events: none;
      opacity: 0;
      transition: opacity ${tooltip.options.duration}ms;
    `;

    document.body.appendChild(tooltip.tooltipElement);

    // Positionner
    this.positionTooltip(tooltip);

    // Animer
    requestAnimationFrame(() => {
      tooltip.tooltipElement.style.opacity = "1";
    });
  }

  // Positionner un tooltip
  positionTooltip(tooltip) {
    const elementRect = tooltip.element.getBoundingClientRect();
    const tooltipRect = tooltip.tooltipElement.getBoundingClientRect();
    const padding = 8;

    let top, left;

    switch (tooltip.options.position) {
      case "top":
        top = elementRect.top - tooltipRect.height - padding;
        left = elementRect.left + (elementRect.width - tooltipRect.width) / 2;
        break;
      case "bottom":
        top = elementRect.bottom + padding;
        left = elementRect.left + (elementRect.width - tooltipRect.width) / 2;
        break;
      case "left":
        top = elementRect.top + (elementRect.height - tooltipRect.height) / 2;
        left = elementRect.left - tooltipRect.width - padding;
        break;
      case "right":
        top = elementRect.top + (elementRect.height - tooltipRect.height) / 2;
        left = elementRect.right + padding;
        break;
    }

    // Ajuster si hors écran
    if (top < 0) top = elementRect.bottom + padding;
    if (left < 0) left = padding;
    if (top + tooltipRect.height > window.innerHeight) {
      top = elementRect.top - tooltipRect.height - padding;
    }
    if (left + tooltipRect.width > window.innerWidth) {
      left = window.innerWidth - tooltipRect.width - padding;
    }

    tooltip.tooltipElement.style.top = `${top}px`;
    tooltip.tooltipElement.style.left = `${left}px`;
  }

  // Démarrer un tour personnalisé
  startCustomTour(tourId, steps) {
    const tour = {
      id: tourId,
      name: `Tour ${tourId}`,
      steps,
    };

    this.startTour(tour);
  }

  // Ajouter des tooltips automatiques
  addAutoTooltips() {
    // Tooltips pour les boutons d'action
    document.querySelectorAll("[data-action]").forEach((button) => {
      const action = button.getAttribute("data-action");
      const tooltipText = this.getActionTooltip(action);
      if (tooltipText) {
        this.createTooltip(button, tooltipText);
      }
    });

    // Tooltips pour les éléments Pro
    document.querySelectorAll("[data-pro]").forEach((element) => {
      const feature = element.getAttribute("data-pro");
      const tooltipText = this.getFeatureTooltip(feature);
      if (tooltipText) {
        this.createTooltip(element, tooltipText);
      }
    });
  }

  // Obtenir le texte du tooltip pour une action
  getActionTooltip(action) {
    const actionTooltips = {
      analyze: "Cliquez pour analyser l'image avec l'IA",
      export: "Exporter les résultats en PDF ou Excel",
      import: "Importer des images depuis votre ordinateur",
      save: "Sauvegarder les résultats",
      delete: "Supprimer cet élément",
      edit: "Modifier les paramètres",
      close: "Fermer cette fenêtre",
      open: "Ouvrir le menu",
      toggle: "Basculer l'affichage",
    };

    return actionTooltips[action];
  }

  // Obtenir le texte du tooltip pour une fonctionnalité
  getFeatureTooltip(feature) {
    const featureTooltips = {
      batch_analysis: "Analyse en lot - Fonctionnalité Pro",
      advanced_analytics: "Analytics avancés - Fonctionnalité Pro",
      api_access: "Accès API - Fonctionnalité Pro",
      admin_panel: "Panneau d'administration - Fonctionnalité Admin",
      unlimited_history: "Historique illimité - Fonctionnalité Pro",
      multi_user: "Multi-utilisateurs - Fonctionnalité Entreprise",
    };

    return featureTooltips[feature];
  }

  // Obtenir l'état de l'onboarding
  getOnboardingState() {
    return {
      isFirstVisit: this.isFirstVisit,
      currentTour: this.currentTour?.id || null,
      tourStep: this.tourStep,
      preferences: this.preferences,
      tooltipsCount: this.tooltips.size,
    };
  }

  // Réinitialiser l'onboarding
  resetOnboarding() {
    localStorage.removeItem("appleAnalyzer_visited");
    localStorage.removeItem("appleAnalyzer_onboarding_prefs");
    this.isFirstVisit = true;
    this.preferences = {
      skipTours: false,
      showTooltips: true,
      completedTours: [],
    };
  }
}

// Instance globale
window.onboarding = new OnboardingManager();
