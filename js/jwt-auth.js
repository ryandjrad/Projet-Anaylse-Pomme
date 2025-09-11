// Système d'authentification JWT robuste pour AppleAnalyzer Pro
class JWTAuthManager {
  constructor() {
    this.jwtToken = null;
    this.refreshToken = null;
    this.tokenExpiry = null;
    this.refreshExpiry = null;
    this.refreshTimer = null;

    this.loadTokens();
    this.setupTokenRefresh();
  }

  // Charger les tokens depuis le stockage sécurisé
  loadTokens() {
    try {
      this.jwtToken = localStorage.getItem("jwt_token");
      this.refreshToken = localStorage.getItem("refresh_token");
      this.tokenExpiry = localStorage.getItem("token_expiry");
      this.refreshExpiry = localStorage.getItem("refresh_expiry");

      if (this.tokenExpiry) {
        this.tokenExpiry = new Date(this.tokenExpiry);
      }
      if (this.refreshExpiry) {
        this.refreshExpiry = new Date(this.refreshExpiry);
      }
    } catch (error) {
      console.error("Erreur chargement tokens:", error);
      this.clearTokens();
    }
  }

  // Sauvegarder les tokens de manière sécurisée
  saveTokens(
    jwtToken,
    refreshToken,
    expiresIn = 3600,
    refreshExpiresIn = 604800
  ) {
    try {
      this.jwtToken = jwtToken;
      this.refreshToken = refreshToken;
      this.tokenExpiry = new Date(Date.now() + expiresIn * 1000);
      this.refreshExpiry = new Date(Date.now() + refreshExpiresIn * 1000);

      localStorage.setItem("jwt_token", jwtToken);
      localStorage.setItem("refresh_token", refreshToken);
      localStorage.setItem("token_expiry", this.tokenExpiry.toISOString());
      localStorage.setItem("refresh_expiry", this.refreshExpiry.toISOString());

      this.setupTokenRefresh();
    } catch (error) {
      console.error("Erreur sauvegarde tokens:", error);
    }
  }

  // Vérifier si le token JWT est valide
  isTokenValid() {
    if (!this.jwtToken || !this.tokenExpiry) {
      return false;
    }

    // Vérifier l'expiration avec une marge de 5 minutes
    const now = new Date();
    const margin = 5 * 60 * 1000; // 5 minutes
    return this.tokenExpiry.getTime() > now.getTime() + margin;
  }

  // Vérifier si le refresh token est valide
  isRefreshTokenValid() {
    if (!this.refreshToken || !this.refreshExpiry) {
      return false;
    }

    return new Date() < this.refreshExpiry;
  }

  // Obtenir le token d'autorisation pour les requêtes
  getAuthHeader() {
    if (this.isTokenValid()) {
      return `Bearer ${this.jwtToken}`;
    }
    return null;
  }

  // Rafraîchir le token automatiquement
  async refreshTokenIfNeeded() {
    if (this.isTokenValid()) {
      return true;
    }

    if (!this.isRefreshTokenValid()) {
      this.clearTokens();
      return false;
    }

    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.refreshToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        this.saveTokens(
          data.access_token,
          data.refresh_token,
          data.expires_in,
          data.refresh_expires_in
        );
        return true;
      } else {
        this.clearTokens();
        return false;
      }
    } catch (error) {
      console.error("Erreur refresh token:", error);
      this.clearTokens();
      return false;
    }
  }

  // Configuration du rafraîchissement automatique
  setupTokenRefresh() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }

    if (this.jwtToken && this.tokenExpiry) {
      // Rafraîchir 5 minutes avant l'expiration
      const refreshTime =
        this.tokenExpiry.getTime() - Date.now() - 5 * 60 * 1000;

      if (refreshTime > 0) {
        this.refreshTimer = setTimeout(() => {
          this.refreshTokenIfNeeded();
        }, refreshTime);
      }
    }
  }

  // Faire une requête authentifiée
  async authenticatedFetch(url, options = {}) {
    const authHeader = this.getAuthHeader();

    if (!authHeader) {
      throw new Error("Token d'authentification invalide");
    }

    const headers = {
      "Content-Type": "application/json",
      Authorization: authHeader,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Si 401, essayer de rafraîchir le token
    if (response.status === 401) {
      const refreshed = await this.refreshTokenIfNeeded();
      if (refreshed) {
        // Retry avec le nouveau token
        return this.authenticatedFetch(url, options);
      } else {
        throw new Error("Session expirée");
      }
    }

    return response;
  }

  // Connexion avec JWT
  async login(credentials) {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const data = await response.json();
        this.saveTokens(
          data.access_token,
          data.refresh_token,
          data.expires_in,
          data.refresh_expires_in
        );

        // Déclencher l'événement de connexion
        document.dispatchEvent(
          new CustomEvent("jwt:login", {
            detail: { user: data.user },
          })
        );

        return { success: true, user: data.user };
      } else {
        const error = await response.json();
        throw new Error(error.message || "Erreur de connexion");
      }
    } catch (error) {
      console.error("Erreur login JWT:", error);
      throw error;
    }
  }

  // Inscription avec JWT
  async register(userData) {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const data = await response.json();
        this.saveTokens(
          data.access_token,
          data.refresh_token,
          data.expires_in,
          data.refresh_expires_in
        );

        // Déclencher l'événement d'inscription
        document.dispatchEvent(
          new CustomEvent("jwt:register", {
            detail: { user: data.user },
          })
        );

        return { success: true, user: data.user };
      } else {
        const error = await response.json();
        throw new Error(error.message || "Erreur d'inscription");
      }
    } catch (error) {
      console.error("Erreur register JWT:", error);
      throw error;
    }
  }

  // Déconnexion
  async logout() {
    try {
      if (this.refreshToken) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.refreshToken}`,
          },
        });
      }
    } catch (error) {
      console.error("Erreur logout:", error);
    } finally {
      this.clearTokens();

      // Déclencher l'événement de déconnexion
      document.dispatchEvent(new CustomEvent("jwt:logout"));
    }
  }

  // Nettoyer les tokens
  clearTokens() {
    this.jwtToken = null;
    this.refreshToken = null;
    this.tokenExpiry = null;
    this.refreshExpiry = null;

    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }

    localStorage.removeItem("jwt_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("token_expiry");
    localStorage.removeItem("refresh_expiry");
  }

  // Vérifier si l'utilisateur est connecté
  isAuthenticated() {
    return this.isTokenValid() || this.isRefreshTokenValid();
  }

  // Obtenir les informations du token (décodage côté client basique)
  getTokenPayload() {
    if (!this.jwtToken) return null;

    try {
      const parts = this.jwtToken.split(".");
      if (parts.length !== 3) return null;

      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
      return JSON.parse(decoded);
    } catch (error) {
      console.error("Erreur décodage token:", error);
      return null;
    }
  }

  // Vérifier les permissions depuis le token
  hasPermission(permission) {
    const payload = this.getTokenPayload();
    if (!payload || !payload.permissions) return false;

    return (
      payload.permissions.includes(permission) ||
      payload.permissions.includes("admin")
    );
  }

  // Obtenir l'utilisateur depuis le token
  getCurrentUser() {
    const payload = this.getTokenPayload();
    if (!payload) return null;

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      permissions: payload.permissions || [],
    };
  }
}

// Instance globale
window.jwtAuth = new JWTAuthManager();
