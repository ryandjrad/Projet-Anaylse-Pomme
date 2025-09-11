// Système d'authentification et gestion des utilisateurs pour AppleAnalyzer Pro
class AuthManager {
  constructor() {
    this.currentUser = null;
    this.userTypes = {
      FREE: "free",
      PRO: "pro",
      ENTERPRISE: "enterprise",
      ADMIN: "admin",
    };
    this.subscriptionPlans = {
      free: {
        name: "Gratuit",
        price: 0,
        analysesPerMonth: 10,
        batchSize: 5,
        historyDays: 30,
        features: ["Analyse simple", "Historique limité", "Export basique"],
      },
      free_trial: {
        name: "Essai gratuit",
        price: 0,
        analysesPerMonth: 50,
        batchSize: 10,
        historyDays: 60,
        features: [
          "Accès temporaire aux fonctionnalités Pro",
          "Analyse en lot limitée",
          "Dashboard limité",
        ],
      },
      pro: {
        name: "Professionnel",
        price: 29.99,
        analysesPerMonth: 500,
        batchSize: 50,
        historyDays: 365,
        features: [
          "Analyses illimitées",
          "Analyse en lot",
          "Historique complet avec photos",
          "Dashboard analytics",
          "Export avancé (Excel, PDF)",
          "API REST",
          "Support prioritaire",
        ],
      },
      enterprise: {
        name: "Entreprise",
        price: 99.99,
        analysesPerMonth: -1, // illimité
        batchSize: 200,
        historyDays: -1, // illimité
        features: [
          "Toutes les fonctionnalités Pro",
          "Multi-utilisateurs",
          "Intégration personnalisée",
          "Rapports automatisés",
          "Support dédié",
          "Formation incluse",
        ],
      },
    };
    this.init();
  }

  // Initialisation
  async init() {
    await this.loadUserFromStorage();
    this.setupEventListeners();
    this.updateUI();
  }

  // Charger l'utilisateur depuis le stockage local
  async loadUserFromStorage() {
    try {
      const userData = localStorage.getItem("appleAnalyzer_user");
      if (userData) {
        this.currentUser = JSON.parse(userData);

        // Vérifier la validité de la session
        if (this.isSessionValid()) {
          await this.refreshUserData();
          this.ensureTrialValidity();
        } else {
          this.logout();
        }
      }
    } catch (error) {
      console.error("Erreur chargement utilisateur:", error);
      this.logout();
    }
  }

  // Vérifier la validité de la session
  isSessionValid() {
    if (!this.currentUser || !this.currentUser.sessionExpiry) {
      return false;
    }
    return new Date() < new Date(this.currentUser.sessionExpiry);
  }

  // Inscription
  async register(userData) {
    try {
      // Validation des données
      this.validateRegistrationData(userData);

      // Simuler l'appel API
      const response = await this.simulateAPICall("/api/auth/register", {
        method: "POST",
        body: userData,
      });

      if (response.success) {
        // Créer l'utilisateur local
        const user = {
          id: this.generateUserId(),
          email: userData.email,
          name: userData.name,
          company: userData.company || null,
          userType: this.userTypes.FREE,
          subscription: {
            plan: "free_trial",
            status: "active",
            startDate: new Date(),
            endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            usage: {
              analysesThisMonth: 0,
              lastReset: new Date(),
            },
          },
          profile: {
            avatar: null,
            preferences: {
              language: "fr",
              notifications: true,
              autoSave: true,
              theme: "light",
            },
          },
          createdAt: new Date(),
          sessionExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
        };

        this.currentUser = user;
        this.saveUserToStorage();
        this.updateUI();
        document.dispatchEvent(
          new CustomEvent("auth:register", {
            detail: { user: this.currentUser },
          })
        );

        return { success: true, user: user };
      } else {
        throw new Error(response.message || "Erreur lors de l'inscription");
      }
    } catch (error) {
      console.error("Erreur inscription:", error);
      throw error;
    }
  }

  // Connexion
  async login(credentials) {
    try {
      // Validation
      if (!credentials.email || !credentials.password) {
        throw new Error("Email et mot de passe requis");
      }

      // Simuler l'appel API
      const response = await this.simulateAPICall("/api/auth/login", {
        method: "POST",
        body: credentials,
      });

      if (response.success) {
        // Charger les données utilisateur
        const userData = await this.fetchUserData(credentials.email);

        this.currentUser = {
          ...userData,
          sessionExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        };

        this.saveUserToStorage();
        this.updateUI();
        this.ensureTrialValidity();
        document.dispatchEvent(
          new CustomEvent("auth:login", { detail: { user: this.currentUser } })
        );

        return { success: true, user: this.currentUser };
      } else {
        throw new Error(response.message || "Identifiants incorrects");
      }
    } catch (error) {
      console.error("Erreur connexion:", error);
      throw error;
    }
  }

  // Déconnexion
  logout() {
    this.currentUser = null;
    localStorage.removeItem("appleAnalyzer_user");
    this.updateUI();
    document.dispatchEvent(new CustomEvent("auth:logout"));

    // Rediriger vers la page de connexion
    this.showAuthModal();
  }

  // Vérifier si l'utilisateur est connecté
  isAuthenticated() {
    return this.currentUser !== null && this.isSessionValid();
  }

  // Vérifier les permissions
  hasPermission(feature) {
    if (!this.isAuthenticated()) {
      return false;
    }

    const planId = this.currentUser.subscription.plan;
    const plan = this.subscriptionPlans[planId];
    const isAdmin = this.currentUser.userType === this.userTypes.ADMIN;
    const isProLike =
      isAdmin ||
      planId === "pro" ||
      planId === "enterprise" ||
      planId === "free_trial";

    switch (feature) {
      case "batch_analysis":
        return isProLike;

      case "advanced_analytics":
        return isProLike;

      case "api_access":
        return isProLike;

      case "admin_panel":
        return isAdmin;

      case "unlimited_history":
        return plan.historyDays === -1;

      case "multi_user":
        return (
          this.currentUser.userType === this.userTypes.ENTERPRISE || isAdmin
        );

      default:
        return true;
    }
  }

  // Vérifier les limites d'usage
  checkUsageLimits(action) {
    if (!this.isAuthenticated()) {
      return { allowed: false, reason: "Connexion requise" };
    }

    const plan = this.subscriptionPlans[this.currentUser.subscription.plan];
    const usage = this.currentUser.subscription.usage;

    // Réinitialiser le compteur mensuel si nécessaire
    this.resetMonthlyUsageIfNeeded();

    switch (action) {
      case "analysis":
        if (plan.analysesPerMonth === -1) {
          return { allowed: true };
        }
        if (usage.analysesThisMonth >= plan.analysesPerMonth) {
          return {
            allowed: false,
            reason: `Limite mensuelle atteinte (${plan.analysesPerMonth} analyses)`,
            upgrade: true,
          };
        }
        return { allowed: true };

      case "batch_analysis":
        if (!this.hasPermission("batch_analysis")) {
          return {
            allowed: false,
            reason: "Fonctionnalité Pro requise",
            upgrade: true,
          };
        }
        return { allowed: true };

      default:
        return { allowed: true };
    }
  }

  // Incrémenter l'usage
  incrementUsage(action, amount = 1) {
    if (!this.isAuthenticated()) return;

    switch (action) {
      case "analysis":
        this.currentUser.subscription.usage.analysesThisMonth += amount;
        break;
    }

    this.saveUserToStorage();
  }

  // Réinitialiser l'usage mensuel si nécessaire
  resetMonthlyUsageIfNeeded() {
    if (!this.currentUser) return;

    const lastReset = new Date(this.currentUser.subscription.usage.lastReset);
    const now = new Date();

    // Si on est dans un nouveau mois
    if (
      lastReset.getMonth() !== now.getMonth() ||
      lastReset.getFullYear() !== now.getFullYear()
    ) {
      this.currentUser.subscription.usage.analysesThisMonth = 0;
      this.currentUser.subscription.usage.lastReset = now;
      this.saveUserToStorage();
    }
  }

  // Mettre à niveau l'abonnement
  async upgradeSubscription(newPlan) {
    try {
      if (!this.isAuthenticated()) {
        throw new Error("Connexion requise");
      }

      if (!this.subscriptionPlans[newPlan]) {
        throw new Error("Plan d'abonnement invalide");
      }

      // Simuler le processus de paiement
      const paymentResult = await this.processPayment(newPlan);

      if (paymentResult.success) {
        // Mettre à jour l'abonnement
        this.currentUser.subscription.plan = newPlan;
        this.currentUser.subscription.status = "active";
        this.currentUser.subscription.startDate = new Date();
        this.currentUser.subscription.endDate = new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ); // 30 jours

        // Mettre à jour le type d'utilisateur
        if (newPlan === "pro") {
          this.currentUser.userType = this.userTypes.PRO;
        } else if (newPlan === "enterprise") {
          this.currentUser.userType = this.userTypes.ENTERPRISE;
        }

        this.saveUserToStorage();
        this.updateUI();
        document.dispatchEvent(
          new CustomEvent("auth:upgrade", {
            detail: { user: this.currentUser, plan: newPlan },
          })
        );

        return { success: true, plan: newPlan };
      } else {
        throw new Error("Échec du paiement");
      }
    } catch (error) {
      console.error("Erreur mise à niveau:", error);
      throw error;
    }
  }

  // Traiter le paiement (simulation)
  async processPayment(plan) {
    return new Promise((resolve) => {
      // Simuler un délai de traitement
      setTimeout(() => {
        // Simuler un succès (90% de chance)
        const success = Math.random() > 0.1;
        resolve({
          success: success,
          transactionId: success ? this.generateTransactionId() : null,
        });
      }, 2000);
    });
  }

  // Mettre à jour l'interface utilisateur
  updateUI() {
    // Mettre à jour les éléments d'interface selon l'état d'authentification
    const authElements = document.querySelectorAll("[data-auth]");
    const userElements = document.querySelectorAll("[data-user]");
    const proElements = document.querySelectorAll("[data-pro]");

    authElements.forEach((element) => {
      const authRequired = element.dataset.auth === "true";
      if (authRequired && !this.isAuthenticated()) {
        element.style.display = "none";
      } else if (!authRequired && this.isAuthenticated()) {
        element.style.display = "none";
      } else {
        element.style.display = "";
      }
    });

    if (this.isAuthenticated()) {
      // Mettre à jour les informations utilisateur
      userElements.forEach((element) => {
        const field = element.dataset.user;
        if (field && this.currentUser[field]) {
          element.textContent = this.currentUser[field];
        }
      });

      // Afficher/masquer les fonctionnalités Pro
      proElements.forEach((element) => {
        const feature = element.dataset.pro;
        if (!this.hasPermission(feature)) {
          element.classList.add("pro-locked");
          element.title = "Fonctionnalité Pro - Mise à niveau requise";
        } else {
          element.classList.remove("pro-locked");
          element.title = "";
        }
      });

      // Mettre à jour les informations d'abonnement
      this.updateSubscriptionUI();
    }
  }

  // Mettre à jour l'interface d'abonnement
  updateSubscriptionUI() {
    const planElements = document.querySelectorAll("[data-plan]");
    const usageElements = document.querySelectorAll("[data-usage]");

    if (this.currentUser) {
      const plan = this.subscriptionPlans[this.currentUser.subscription.plan];
      const usage = this.currentUser.subscription.usage;

      planElements.forEach((element) => {
        const field = element.dataset.plan;
        switch (field) {
          case "name":
            element.textContent = plan.name;
            break;
          case "price":
            element.textContent =
              plan.price === 0 ? "Gratuit" : `${plan.price}€/mois`;
            break;
        }
      });

      usageElements.forEach((element) => {
        const field = element.dataset.usage;
        switch (field) {
          case "analyses":
            const max =
              plan.analysesPerMonth === -1 ? "∞" : plan.analysesPerMonth;
            element.textContent = `${usage.analysesThisMonth} / ${max}`;
            break;
        }
      });
    }
  }

  // Afficher le modal d'authentification
  showAuthModal(mode = "login") {
    const modal = document.getElementById("authModal");
    if (modal) {
      modal.classList.add("active");
      this.switchAuthMode(mode);
    }
  }

  // Masquer le modal d'authentification
  hideAuthModal() {
    const modal = document.getElementById("authModal");
    if (modal) {
      modal.classList.remove("active");
    }
  }

  // Changer le mode d'authentification
  switchAuthMode(mode) {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");

    if (mode === "login") {
      loginForm.style.display = "block";
      registerForm.style.display = "none";
      loginTab.classList.add("active");
      registerTab.classList.remove("active");
    } else {
      loginForm.style.display = "none";
      registerForm.style.display = "block";
      loginTab.classList.remove("active");
      registerTab.classList.add("active");
    }
  }

  // Afficher le modal de mise à niveau
  showUpgradeModal() {
    const modal = document.getElementById("upgradeModal");
    if (modal) {
      modal.classList.add("active");
      this.populateUpgradeModal();
    }
  }

  // Remplir le modal de mise à niveau
  populateUpgradeModal() {
    const plansContainer = document.getElementById("subscriptionPlans");
    if (!plansContainer) return;

    plansContainer.innerHTML = "";

    Object.entries(this.subscriptionPlans).forEach(([planId, plan]) => {
      const isCurrentPlan =
        this.currentUser && this.currentUser.subscription.plan === planId;

      const planElement = document.createElement("div");
      planElement.className = `plan-card ${isCurrentPlan ? "current" : ""}`;
      planElement.innerHTML = `
                <div class="plan-header">
                    <h3>${plan.name}</h3>
                    <div class="plan-price">
                        ${
                          plan.price === 0
                            ? "Gratuit"
                            : `${plan.price}€<span>/mois</span>`
                        }
                    </div>
                </div>
                <div class="plan-features">
                    ${plan.features
                      .map(
                        (feature) => `<div class="feature">✓ ${feature}</div>`
                      )
                      .join("")}
                </div>
                <div class="plan-limits">
                    <div>Analyses: ${
                      plan.analysesPerMonth === -1
                        ? "Illimitées"
                        : plan.analysesPerMonth + "/mois"
                    }</div>
                    <div>Lot max: ${plan.batchSize} images</div>
                    <div>Historique: ${
                      plan.historyDays === -1
                        ? "Illimité"
                        : plan.historyDays + " jours"
                    }</div>
                </div>
                <button class="btn ${
                  isCurrentPlan ? "btn-secondary" : "btn-primary"
                }" 
                        ${
                          isCurrentPlan
                            ? "disabled"
                            : `onclick="authManager.upgradeSubscription('${planId}')"`
                        }>
                    ${isCurrentPlan ? "Plan actuel" : "Choisir ce plan"}
                </button>
            `;

      plansContainer.appendChild(planElement);
    });
  }

  // Vérifier et appliquer l'expiration d'essai gratuit
  ensureTrialValidity() {
    if (!this.currentUser) return;
    const planId = this.currentUser.subscription?.plan;
    if (planId === "free_trial") {
      const ends = this.currentUser.subscription.endDate
        ? new Date(this.currentUser.subscription.endDate)
        : null;
      if (ends && new Date() > ends) {
        // Downgrade au plan gratuit
        this.currentUser.subscription.plan = "free";
        this.currentUser.userType = this.userTypes.FREE;
        this.saveUserToStorage();
        this.updateUI();
        this.showError(
          "Votre essai gratuit est terminé. Vous êtes repassé au plan Gratuit."
        );
      }
    }
  }

  // Configuration des écouteurs d'événements
  setupEventListeners() {
    // Formulaire de connexion
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        try {
          await this.login({
            email: formData.get("email"),
            password: formData.get("password"),
          });
          this.hideAuthModal();
        } catch (error) {
          this.showError(error.message);
        }
      });
    }

    // Formulaire d'inscription
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
      registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        try {
          await this.register({
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password"),
            company: formData.get("company"),
          });
          this.hideAuthModal();
        } catch (error) {
          this.showError(error.message);
        }
      });
    }
  }

  // Utilitaires
  validateRegistrationData(data) {
    if (!data.name || data.name.length < 2) {
      throw new Error("Nom requis (minimum 2 caractères)");
    }
    if (!data.email || !this.isValidEmail(data.email)) {
      throw new Error("Email valide requis");
    }
    if (!data.password || data.password.length < 6) {
      throw new Error("Mot de passe requis (minimum 6 caractères)");
    }
  }

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  generateUserId() {
    return (
      "user_" + Date.now().toString(36) + Math.random().toString(36).substr(2)
    );
  }

  generateTransactionId() {
    return (
      "txn_" + Date.now().toString(36) + Math.random().toString(36).substr(2)
    );
  }

  async simulateAPICall(endpoint, options) {
    // Simuler un délai réseau
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Simuler des réponses selon l'endpoint
    if (endpoint.includes("/register")) {
      return { success: true, message: "Inscription réussie" };
    } else if (endpoint.includes("/login")) {
      return { success: true, message: "Connexion réussie" };
    }

    return { success: true };
  }

  async fetchUserData(email) {
    // Simulation côté client: déterminer le rôle/plan selon l'email
    const domain = (email.split("@")[1] || "").toLowerCase();
    const local = (email.split("@")[0] || "").toLowerCase();

    let userType = this.userTypes.FREE;
    let plan = "free";
    let trialEnd = null;

    // Règles simples de mapping (démo)
    if (domain === "admin.com" || local.startsWith("admin")) {
      userType = this.userTypes.ADMIN;
      plan = "enterprise";
    } else if (domain === "pro.com") {
      userType = this.userTypes.PRO;
      plan = "pro";
    } else if (domain === "trial.com" || local.includes("trial")) {
      userType = this.userTypes.FREE;
      plan = "free_trial";
      trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    }

    return {
      id: this.generateUserId(),
      email: email,
      name: email.split("@")[0],
      company: null,
      userType: userType,
      subscription: {
        plan: plan,
        status: "active",
        startDate: new Date(),
        endDate: trialEnd,
        usage: {
          analysesThisMonth: 0,
          lastReset: new Date(),
        },
      },
      profile: {
        avatar: null,
        preferences: {
          language: "fr",
          notifications: true,
          autoSave: true,
          theme: "light",
        },
      },
      createdAt: new Date(),
    };
  }

  async refreshUserData() {
    // Actualiser les données utilisateur depuis le serveur
    if (this.currentUser) {
      try {
        const updatedData = await this.fetchUserData(this.currentUser.email);
        this.currentUser = { ...this.currentUser, ...updatedData };
        this.saveUserToStorage();
      } catch (error) {
        console.error("Erreur actualisation utilisateur:", error);
      }
    }
  }

  saveUserToStorage() {
    if (this.currentUser) {
      localStorage.setItem(
        "appleAnalyzer_user",
        JSON.stringify(this.currentUser)
      );
    }
  }

  showError(message) {
    // Afficher une notification d'erreur
    if (window.app && window.app.showToast) {
      window.app.showToast(message, "error");
    } else {
      alert(message);
    }
  }

  // Admin: changer de plan (local)
  async setPlan(planId) {
    if (!this.isAuthenticated() || !this.hasPermission("admin_panel")) {
      throw new Error("Permission admin requise");
    }
    if (!this.subscriptionPlans[planId]) {
      throw new Error("Plan invalide");
    }
    this.currentUser.subscription.plan = planId;
    // Adapter le type utilisateur
    if (planId === "pro") this.currentUser.userType = this.userTypes.PRO;
    else if (planId === "enterprise")
      this.currentUser.userType = this.userTypes.ENTERPRISE;
    else this.currentUser.userType = this.userTypes.FREE;
    // Réajuster la date de fin pour free_trial
    if (planId === "free_trial") {
      this.currentUser.subscription.endDate = new Date(
        Date.now() + 14 * 24 * 60 * 60 * 1000
      );
    } else {
      this.currentUser.subscription.endDate = null;
    }
    this.saveUserToStorage();
    this.updateUI();
    return true;
  }

  // Admin: réinitialiser l'usage mensuel
  async resetUsage() {
    if (!this.isAuthenticated() || !this.hasPermission("admin_panel")) {
      throw new Error("Permission admin requise");
    }
    this.currentUser.subscription.usage.analysesThisMonth = 0;
    this.currentUser.subscription.usage.lastReset = new Date();
    this.saveUserToStorage();
    this.updateUI();
    return true;
  }

  // Getters publics
  getCurrentUser() {
    return this.currentUser;
  }

  getCurrentPlan() {
    return this.currentUser
      ? this.subscriptionPlans[this.currentUser.subscription.plan]
      : null;
  }

  getUsageStats() {
    if (!this.currentUser) return null;

    const plan = this.getCurrentPlan();
    const usage = this.currentUser.subscription.usage;

    return {
      analysesUsed: usage.analysesThisMonth,
      analysesLimit: plan.analysesPerMonth,
      analysesRemaining:
        plan.analysesPerMonth === -1
          ? -1
          : plan.analysesPerMonth - usage.analysesThisMonth,
      resetDate: new Date(
        usage.lastReset.getFullYear(),
        usage.lastReset.getMonth() + 1,
        1
      ),
    };
  }
}

// Instance globale
window.authManager = new AuthManager();
