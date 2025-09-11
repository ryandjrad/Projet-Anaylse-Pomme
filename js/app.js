// Application principale FruitAnalyzer
class FruitAnalyzerApp {
  constructor() {
    this.currentFile = null;
    this.isAnalyzing = false;
    this.currentResult = null;
    this.init();
  }

  // Initialisation de l'application
  init() {
    this.bindEvents();
    this.loadStats();
    this.loadHistory();
    this.showToast("Application prête !", "success");
  }

  // Liaison des événements
  bindEvents() {
    // Upload events
    const uploadArea = document.getElementById("uploadArea");
    const fileInput = document.getElementById("fileInput");
    const selectFileBtn = document.getElementById("selectFileBtn");

    // Drag & Drop
    uploadArea.addEventListener("dragover", this.handleDragOver.bind(this));
    uploadArea.addEventListener("dragleave", this.handleDragLeave.bind(this));
    uploadArea.addEventListener("drop", this.handleDrop.bind(this));
    uploadArea.addEventListener("click", () => fileInput.click());

    // File selection
    selectFileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      fileInput.click();
    });
    fileInput.addEventListener("change", this.handleFileSelect.bind(this));

    // Preview events
    const changeImageBtn = document.getElementById("changeImageBtn");
    const analyzeBtn = document.getElementById("analyzeBtn");

    changeImageBtn.addEventListener("click", () => {
      this.resetToUpload();
    });
    analyzeBtn.addEventListener("click", this.startAnalysis.bind(this));

    // Results events
    const newAnalysisBtn = document.getElementById("newAnalysisBtn");
    const saveResultBtn = document.getElementById("saveResultBtn");

    newAnalysisBtn.addEventListener("click", this.resetToUpload.bind(this));
    saveResultBtn.addEventListener("click", this.saveCurrentResult.bind(this));

    // History events
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    clearHistoryBtn.addEventListener("click", this.clearHistory.bind(this));
  }

  // Gestion du drag over
  handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add("dragover");
  }

  // Gestion du drag leave
  handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("dragover");
  }

  // Gestion du drop
  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("dragover");

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      this.processFiles(Array.from(files));
    }
  }

  // Gestion de la sélection de fichier
  handleFileSelect(e) {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      this.processFiles(files);
    }
  }

  // Traitement d'une liste de fichiers
  async processFiles(files) {
    // Filtrer et valider
    const valid = files.filter((f) => this.validateFile(f));
    if (valid.length === 0) return;

    // Si un seul fichier, comportement précédent
    if (valid.length === 1) {
      this.currentFile = valid[0];
      this.showPreview(valid[0]);
      return;
    }

    // Si plusieurs: enchaîner les analyses et sauvegarder dans l'historique
    this.showToast(
      `${valid.length} images détectées. Lancement des analyses...`,
      "info"
    );
    for (const file of valid) {
      try {
        // Prévisualisation éphémère
        this.currentFile = file;
        this.showPreview(file);
        await this.startAnalysis();
        // Sauvegarde auto si résultat obtenu
        if (this.currentResult) {
          storageManager.addAnalysis(this.currentResult);
        }
      } catch (err) {
        console.error("Erreur analyse lot (basique):", err);
      }
    }
    this.showToast("Analyses multiples terminées", "success");
    this.loadStats();
    this.loadHistory();
  }

  // Traitement du fichier (compat rétro)
  processFile(file) {
    // Validation du fichier
    if (!this.validateFile(file)) {
      return;
    }

    this.currentFile = file;
    this.showPreview(file);
  }

  // Validation du fichier
  validateFile(file) {
    // Vérifier le type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      this.showToast(
        "Format de fichier non supporté. Utilisez JPG, PNG ou WebP.",
        "error"
      );
      return false;
    }

    // Vérifier la taille (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      this.showToast("Fichier trop volumineux. Maximum 5MB autorisé.", "error");
      return false;
    }

    return true;
  }

  // Afficher la prévisualisation
  showPreview(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const previewImage = document.getElementById("previewImage");
      previewImage.src = e.target.result;

      // Masquer l'upload et afficher la preview
      document.querySelector(".upload-section").style.display = "none";
      document.getElementById("previewSection").style.display = "block";

      this.showToast("Image chargée avec succès !", "success");
    };
    reader.readAsDataURL(file);
  }

  // Démarrer l'analyse
  async startAnalysis() {
    if (!this.currentFile || this.isAnalyzing) {
      return;
    }

    this.isAnalyzing = true;

    // Afficher l'overlay de chargement
    const overlay = document.getElementById("previewOverlay");
    overlay.classList.add("active");

    // Désactiver le bouton
    const analyzeBtn = document.getElementById("analyzeBtn");
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = "<span>⏳</span> Analyse en cours...";

    try {
      // Lancer l'analyse avec l'analyseur de pommes
      const result = await fruitAnalyzer.analyzeImage(this.currentFile);

      // Afficher les résultats
      this.displayResults(result);

      this.showToast("Analyse terminée !", "success");
    } catch (error) {
      console.error("Erreur lors de l'analyse:", error);
      this.showToast("Erreur lors de l'analyse. Veuillez réessayer.", "error");
    } finally {
      // Masquer l'overlay et réactiver le bouton
      overlay.classList.remove("active");
      analyzeBtn.disabled = false;
      analyzeBtn.innerHTML = "<span>🔍</span> Analyser cette pomme";
      this.isAnalyzing = false;
    }
  }

  // Afficher les résultats
  displayResults(result) {
    // Masquer la preview et afficher les résultats
    document.getElementById("previewSection").style.display = "none";
    document.getElementById("resultsSection").style.display = "block";

    // Mettre à jour les informations du fruit
    document.getElementById("fruitEmoji").textContent = result.fruitEmoji;
    document.getElementById("fruitName").textContent = result.fruitName;
    document.getElementById("analysisTime").textContent = this.formatDate(
      result.analysisDate
    );

    // Score global
    const scoreValue = document.getElementById("scoreValue");
    scoreValue.textContent = result.overallScore;

    // Couleur du score selon la qualité
    const scoreCircle = document.querySelector(".score-circle");
    const qualityColors = {
      excellent: "#10b981",
      good: "#22c55e",
      average: "#f59e0b",
      poor: "#ef4444",
    };
    scoreCircle.style.background =
      qualityColors[result.qualityLevel] || "#64748b";

    // Métriques
    this.updateMetric("freshness", result.metrics.freshness);
    this.updateMetric("maturity", result.metrics.maturity);
    this.updateMetric("health", result.metrics.health);

    // Recommandations
    this.updateRecommendations(result.recommendations);

    // Sauvegarder le résultat actuel
    this.currentResult = result;

    // Faire défiler vers les résultats
    document.getElementById("resultsSection").scrollIntoView({
      behavior: "smooth",
    });
  }

  // Mettre à jour une métrique
  updateMetric(type, metric) {
    const valueElement = document.getElementById(`${type}Value`);
    const progressElement = document.getElementById(`${type}Progress`);

    valueElement.textContent = metric.label;
    progressElement.style.width = `${metric.score}%`;

    // Animation de la barre de progression
    progressElement.style.width = "0%";
    setTimeout(() => {
      progressElement.style.width = `${metric.score}%`;
    }, 100);
  }

  // Mettre à jour les recommandations
  updateRecommendations(recommendations) {
    const container = document.getElementById("recommendationList");
    container.innerHTML = "";

    recommendations.forEach((rec) => {
      const item = document.createElement("div");
      item.className = "recommendation-item";
      item.innerHTML = `
                <span class="rec-icon">${rec.icon}</span>
                <span>${rec.text}</span>
            `;
      container.appendChild(item);
    });
  }

  // Sauvegarder le résultat actuel
  async saveCurrentResult() {
    if (!this.currentResult) {
      this.showToast("Aucun résultat à sauvegarder", "warning");
      return;
    }

    // Générer une miniature pour l'historique
    let thumb = null;
    try {
      const preview = document.getElementById("previewImage");
      if (preview && preview.src) {
        thumb = await this.generateThumbnailFromDataUrl(preview.src, 120);
      }
    } catch (e) {
      console.warn("Génération miniature échouée (save)", e);
    }

    const analysisToSave = thumb
      ? { ...this.currentResult, thumbnail: thumb }
      : { ...this.currentResult };

    const success = storageManager.addAnalysis(analysisToSave);
    if (success) {
      this.showToast("Résultat sauvegardé !", "success");
      this.loadStats();
      this.loadHistory();
    } else {
      this.showToast("Erreur lors de la sauvegarde", "error");
    }
  }

  // Réinitialiser vers l'upload
  resetToUpload() {
    // Masquer les sections
    document.getElementById("previewSection").style.display = "none";
    document.getElementById("resultsSection").style.display = "none";

    // Afficher l'upload
    document.querySelector(".upload-section").style.display = "block";

    // Réinitialiser les variables
    this.currentFile = null;
    this.currentResult = null;

    // Réinitialiser l'input file
    document.getElementById("fileInput").value = "";

    // Faire défiler vers le haut
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Charger les statistiques
  loadStats() {
    const stats = storageManager.getStats();
    document.getElementById("totalAnalyses").textContent = stats.totalAnalyses;
  }

  // Charger l'historique
  loadHistory() {
    const analyses = storageManager.getAnalyses();
    const container = document.getElementById("historyList");

    if (analyses.length === 0) {
      container.innerHTML = `
                <div class="history-empty">
                    <div class="empty-icon">📊</div>
                    <p>Aucune analyse effectuée</p>
                    <small>Vos analyses apparaîtront ici</small>
                </div>
            `;
      return;
    }

    container.innerHTML = "";

    // Afficher les 5 dernières analyses
    analyses.slice(0, 5).forEach((analysis) => {
      const item = document.createElement("div");
      item.className = "history-item";
      item.innerHTML = `
                <div class="history-thumb">
                  ${
                    analysis.thumbnail
                      ? `<img class="history-thumb-img" src="${analysis.thumbnail}" alt="${analysis.fruitName}">`
                      : `<div class=\"history-fruit\">${analysis.fruitEmoji}</div>`
                  }
                </div>
                <div class="history-details">
                    <div class="history-name">${analysis.fruitName}</div>
                    <div class="history-time">${this.formatDate(
                      new Date(analysis.timestamp)
                    )}</div>
                </div>
                <div class="history-score">${analysis.overallScore}/100</div>
            `;

      // Ajouter un événement de clic pour revoir l'analyse
      item.addEventListener("click", () => {
        this.showAnalysisDetails(analysis);
      });

      container.appendChild(item);
    });
  }

  // Générer une miniature depuis un DataURL
  generateThumbnailFromDataUrl(dataUrl, maxSize = 120) {
    return new Promise((resolve, reject) => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const ratio = Math.min(
              maxSize / img.width,
              maxSize / img.height,
              1
            );
            const w = Math.round(img.width * ratio);
            const h = Math.round(img.height * ratio);
            canvas.width = w;
            canvas.height = h;
            ctx.drawImage(img, 0, 0, w, h);
            const thumb = canvas.toDataURL("image/jpeg", 0.7);
            resolve(thumb);
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Impossible de charger l'image"));
        img.src = dataUrl;
      } catch (e) {
        reject(e);
      }
    });
  }

  // Afficher les détails d'une analyse
  showAnalysisDetails(analysis) {
    // Simuler l'affichage des résultats
    this.currentResult = analysis;
    this.displayResults(analysis);

    // Masquer les autres sections
    document.querySelector(".upload-section").style.display = "none";
    document.getElementById("previewSection").style.display = "none";
  }

  // Effacer l'historique
  clearHistory() {
    if (confirm("Êtes-vous sûr de vouloir effacer tout l'historique ?")) {
      const success = storageManager.clearAnalyses();
      if (success) {
        this.showToast("Historique effacé", "success");
        this.loadStats();
        this.loadHistory();
      } else {
        this.showToast("Erreur lors de l'effacement", "error");
      }
    }
  }

  // Afficher une notification toast
  showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const icons = {
      success: "✅",
      error: "❌",
      warning: "⚠️",
      info: "ℹ️",
    };

    toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-message">${message}</div>
        `;

    container.appendChild(toast);

    // Animation d'entrée
    setTimeout(() => toast.classList.add("show"), 100);

    // Suppression automatique après 4 secondes
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        if (container.contains(toast)) {
          container.removeChild(toast);
        }
      }, 300);
    }, 4000);
  }

  // Formater une date
  formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days} jour${days > 1 ? "s" : ""}`;

    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  }

  // Utilitaires pour le développement
  exportData() {
    const data = storageManager.exportData();
    if (data) {
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fruitanalyzer-export-${
        new Date().toISOString().split("T")[0]
      }.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.showToast("Données exportées !", "success");
    }
  }

  // Obtenir des statistiques détaillées
  getDetailedStats() {
    const analyses = storageManager.getAnalyses();
    if (analyses.length === 0) return null;

    const fruitCounts = {};
    let totalScore = 0;
    let bestScore = 0;
    let worstScore = 100;

    analyses.forEach((analysis) => {
      const fruitType = analysis.variety || analysis.fruitType || "unknown";
      fruitCounts[fruitType] = (fruitCounts[fruitType] || 0) + 1;
      totalScore += analysis.overallScore;
      bestScore = Math.max(bestScore, analysis.overallScore);
      worstScore = Math.min(worstScore, analysis.overallScore);
    });

    const mostAnalyzedFruit = Object.entries(fruitCounts).sort(
      ([, a], [, b]) => b - a
    )[0];

    return {
      totalAnalyses: analyses.length,
      averageScore: Math.round(totalScore / analyses.length),
      bestScore,
      worstScore,
      mostAnalyzedFruit: mostAnalyzedFruit
        ? {
            type: mostAnalyzedFruit[0],
            count: mostAnalyzedFruit[1],
          }
        : null,
      fruitDistribution: fruitCounts,
    };
  }
}

// Initialisation de l'application quand le DOM est prêt
document.addEventListener("DOMContentLoaded", () => {
  window.app = new FruitAnalyzerApp();

  // Exposer quelques fonctions utiles globalement
  window.exportData = () => app.exportData();
  window.getStats = () => app.getDetailedStats();

  console.log("🍎 FruitAnalyzer initialisé avec succès !");
  console.log("💡 Tapez exportData() pour exporter vos données");
  console.log("📊 Tapez getStats() pour voir les statistiques détaillées");
});
