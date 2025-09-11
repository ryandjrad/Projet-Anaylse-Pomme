// Application principale AppleAnalyzer Pro
class AppleAnalyzerProApp {
  constructor() {
    this.currentFile = null;
    this.currentResult = null;
    this.isAnalyzing = false;
    this.currentPage = "analyze";
    this.init();
  }

  // Initialisation de l'application
  async init() {
    this.bindEvents();
    this.setupNavigation();
    this.setupBatchAnalysis();
    this.setupHistoryManagement();
    this.loadInitialData();

    // Vérifier l'authentification au démarrage
    if (authManager.isAuthenticated()) {
      this.updateUIForAuthenticatedUser();
    }
  }

  // Liaison des événements
  bindEvents() {
    // Upload events pour analyse simple
    const uploadArea = document.getElementById("uploadArea");
    const fileInput = document.getElementById("fileInput");
    const selectFileBtn = document.getElementById("selectFileBtn");

    if (uploadArea && fileInput && selectFileBtn) {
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
    }

    // Preview events
    const changeImageBtn = document.getElementById("changeImageBtn");
    const analyzeBtn = document.getElementById("analyzeBtn");

    if (changeImageBtn) {
      changeImageBtn.addEventListener("click", () => {
        this.resetToUpload();
      });
    }

    if (analyzeBtn) {
      analyzeBtn.addEventListener("click", this.startAnalysis.bind(this));
    }

    // Results events
    const newAnalysisBtn = document.getElementById("newAnalysisBtn");
    const saveResultBtn = document.getElementById("saveResultBtn");

    if (newAnalysisBtn) {
      newAnalysisBtn.addEventListener("click", this.resetToUpload.bind(this));
    }

    if (saveResultBtn) {
      saveResultBtn.addEventListener(
        "click",
        this.saveCurrentResult.bind(this)
      );
    }

    // History events
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", this.clearHistory.bind(this));
    }
  }

  // Configuration de la navigation
  setupNavigation() {
    const navItems = document.querySelectorAll(".nav-item[data-page]");
    navItems.forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const page = item.dataset.page;

        // Vérifier les permissions pour les fonctionnalités Pro
        if (item.dataset.pro && !authManager.hasPermission(item.dataset.pro)) {
          authManager.showUpgradeModal();
          return;
        }

        this.navigateToPage(page);
      });
    });
  }

  // Navigation entre les pages
  navigateToPage(page) {
    // Masquer toutes les pages
    document.querySelectorAll(".page-content").forEach((p) => {
      p.classList.remove("active");
    });

    // Désactiver tous les nav items
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active");
    });

    // Afficher la page demandée
    const targetPage = document.getElementById(`${page}Page`);
    if (targetPage) {
      targetPage.classList.add("active");
    }

    // Activer le nav item correspondant
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) {
      navItem.classList.add("active");
    }

    this.currentPage = page;

    // Actions spécifiques par page
    switch (page) {
      case "dashboard":
        if (authManager.hasPermission("advanced_analytics")) {
          analyticsDashboard.loadDashboard();
        }
        break;
      case "history":
        this.loadHistory();
        break;
      case "batch":
        this.initializeBatchPage();
        break;
    }
  }

  // Configuration de l'analyse en lot
  setupBatchAnalysis() {
    const batchUploadArea = document.getElementById("batchUploadArea");
    const batchFileInput = document.getElementById("batchFileInput");
    const selectBatchBtn = document.getElementById("selectBatchBtn");
    const analyzeBatchBtn = document.getElementById("analyzeBatchBtn");

    if (batchUploadArea && batchFileInput) {
      // Drag & Drop pour lot
      batchUploadArea.addEventListener(
        "dragover",
        this.handleBatchDragOver.bind(this)
      );
      batchUploadArea.addEventListener(
        "dragleave",
        this.handleBatchDragLeave.bind(this)
      );
      batchUploadArea.addEventListener("drop", this.handleBatchDrop.bind(this));
      batchUploadArea.addEventListener("click", () => batchFileInput.click());

      batchFileInput.addEventListener(
        "change",
        this.handleBatchFileSelect.bind(this)
      );
    }

    if (selectBatchBtn) {
      selectBatchBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        batchFileInput.click();
      });
    }

    if (analyzeBatchBtn) {
      analyzeBatchBtn.addEventListener(
        "click",
        this.startBatchAnalysis.bind(this)
      );
    }

    // Configuration des callbacks du batch analyzer
    batchAnalyzer.setProgressCallback(this.updateBatchProgress.bind(this));
    batchAnalyzer.setCompletionCallback(this.handleBatchCompletion.bind(this));
  }

  // Initialiser la page d'analyse en lot
  initializeBatchPage() {
    if (!authManager.hasPermission("batch_analysis")) {
      this.showBatchUpgradePrompt();
      return;
    }

    // Réinitialiser l'interface
    document.getElementById("batchPreview").style.display = "none";
    document.getElementById("batchProgress").style.display = "none";
    document.getElementById("batchResults").style.display = "none";
  }

  // Afficher le prompt de mise à niveau pour l'analyse en lot
  showBatchUpgradePrompt() {
    const batchPage = document.getElementById("batchPage");
    if (batchPage) {
      batchPage.innerHTML = `
                <div class="upgrade-prompt">
                    <div class="upgrade-icon">📦</div>
                    <h2>Analyse en Lot Pro</h2>
                    <p>Analysez jusqu'à 50 pommes simultanément avec des rapports détaillés.</p>
                    <div class="upgrade-features">
                        <div class="feature">✓ Analyse de 50 images simultanément</div>
                        <div class="feature">✓ Rapports de lot détaillés</div>
                        <div class="feature">✓ Statistiques comparatives</div>
                        <div class="feature">✓ Export Excel et PDF</div>
                    </div>
                    <button class="btn btn-primary" onclick="authManager.showUpgradeModal()">
                        Passer à Pro
                    </button>
                </div>
            `;
    }
  }

  // Gestion du drag over pour analyse simple
  handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add("dragover");
  }

  // Gestion du drag leave pour analyse simple
  handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("dragover");
  }

  // Gestion du drop pour analyse simple
  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("dragover");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      this.processFile(files[0]);
    }
  }

  // Gestion de la sélection de fichier pour analyse simple
  handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
      this.processFile(file);
    }
  }

  // Gestion du drag over pour lot
  handleBatchDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add("dragover");
  }

  // Gestion du drag leave pour lot
  handleBatchDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("dragover");
  }

  // Gestion du drop pour lot
  handleBatchDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("dragover");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      this.processBatchFiles(files);
    }
  }

  // Gestion de la sélection de fichiers pour lot
  handleBatchFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
      this.processBatchFiles(files);
    }
  }

  // Traitement du fichier pour analyse simple
  processFile(file) {
    // Vérifier les limites d'usage
    const usageCheck = authManager.checkUsageLimits("analysis");
    if (!usageCheck.allowed) {
      this.showToast(usageCheck.reason, "warning");
      if (usageCheck.upgrade) {
        authManager.showUpgradeModal();
      }
      return;
    }

    // Validation du fichier
    if (!this.validateFile(file)) {
      return;
    }

    this.currentFile = file;
    this.showPreview(file);
  }

  // Traitement des fichiers pour lot
  processBatchFiles(files) {
    // Vérifier les permissions
    if (!authManager.hasPermission("batch_analysis")) {
      this.showToast("Fonctionnalité Pro requise", "warning");
      authManager.showUpgradeModal();
      return;
    }

    const result = batchAnalyzer.addFiles(files);

    if (result.errors.length > 0) {
      result.errors.forEach((error) => {
        this.showToast(error, "error");
      });
    }

    if (result.added > 0) {
      this.showToast(`${result.added} images ajoutées au lot`, "success");
      this.updateBatchPreview();
    }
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

    // Vérifier la taille (5MB max pour analyse simple)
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
      if (previewImage) {
        previewImage.src = e.target.result;
      }

      // Masquer l'upload et afficher la preview
      const uploadSection = document.getElementById("uploadSection");
      const previewSection = document.getElementById("previewSection");

      if (uploadSection) uploadSection.style.display = "none";
      if (previewSection) previewSection.style.display = "block";

      this.showToast("Image chargée avec succès !", "success");
    };
    reader.readAsDataURL(file);
  }

  // Démarrer l'analyse simple
  async startAnalysis() {
    if (!this.currentFile || this.isAnalyzing) {
      return;
    }

    // Vérifier à nouveau les limites
    const usageCheck = authManager.checkUsageLimits("analysis");
    if (!usageCheck.allowed) {
      this.showToast(usageCheck.reason, "warning");
      return;
    }

    this.isAnalyzing = true;

    // Afficher l'overlay de chargement
    const overlay = document.getElementById("previewOverlay");
    if (overlay) {
      overlay.classList.add("active");
    }

    // Désactiver le bouton
    const analyzeBtn = document.getElementById("analyzeBtn");
    if (analyzeBtn) {
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = "<span>⏳</span> Analyse en cours...";
    }

    try {
      // Utiliser le Web Worker si disponible pour éviter le blocage UI
      const useWorker = !!window.analysisWorkerClient;
      let unsubscribe = null;

      if (useWorker) {
        unsubscribe = window.analysisWorkerClient.on((type, payload) => {
          if (type === "progress") {
            this.updateAnalysisProgress(payload);
          } else if (type === "error") {
            console.error("Worker error:", payload?.message);
          }
        });

        await window.analysisWorkerClient.analyze(this.currentFile);

        // Attendre le résultat via promesse
        const result = await new Promise((resolve, reject) => {
          const off = window.analysisWorkerClient.on((t, p) => {
            if (t === "result") {
              off();
              resolve(p.result);
            } else if (t === "error") {
              off();
              reject(new Error(p?.message || "Erreur worker"));
            }
          });
        });

        authManager.incrementUsage("analysis");
        this.displayResults(result);
        this.showToast("Analyse terminée !", "success");
      } else {
        // Fallback direct (sans worker)
        const result = await advancedAppleAnalyzer.analyzeApple(
          this.currentFile
        );
        authManager.incrementUsage("analysis");
        this.displayResults(result);
        this.showToast("Analyse terminée !", "success");
      }
    } catch (error) {
      console.error("Erreur lors de l'analyse:", error);
      this.showToast("Erreur lors de l'analyse. Veuillez réessayer.", "error");
    } finally {
      // Masquer l'overlay et réactiver le bouton
      if (overlay) {
        overlay.classList.remove("active");
      }
      if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = "<span>🔍</span> Analyser cette pomme";
      }
      this.isAnalyzing = false;
    }
  }

  // Mettre à jour la progression d'analyse (UI overlay)
  updateAnalysisProgress(progress) {
    const steps = Array.from(
      document.querySelectorAll(".progress-steps .step")
    );
    const map = { preprocess: 0, features: 0, scoring: 1, finalize: 2 };
    const idx = typeof map[progress.step] === "number" ? map[progress.step] : 0;
    steps.forEach((el, i) => {
      if (i <= idx) el.classList.add("active");
    });
  }

  // Afficher les résultats
  displayResults(result) {
    // Masquer la preview et afficher les résultats
    const previewSection = document.getElementById("previewSection");
    const resultsSection = document.getElementById("resultsSection");

    if (previewSection) previewSection.style.display = "none";
    if (resultsSection) resultsSection.style.display = "block";

    // Mettre à jour les informations du fruit
    this.updateElement("fruitEmoji", result.emoji);
    this.updateElement("fruitName", result.varietyName);
    this.updateElement("analysisTime", this.formatDate(result.analysisDate));

    // Score global
    this.updateElement("scoreValue", result.overallScore);

    // Couleur du score selon le grade commercial
    const scoreCircle = document.querySelector(".score-circle");
    if (scoreCircle) {
      const gradeColors = {
        extra: "#10b981",
        classe1: "#22c55e",
        classe2: "#f59e0b",
        industrie: "#ef4444",
        rebut: "#dc2626",
      };
      scoreCircle.style.background =
        gradeColors[result.commercialGrade] || "#64748b";
    }

    // Métriques avancées
    this.updateAdvancedMetric("freshness", result.visualScore, "Aspect Visuel");
    this.updateAdvancedMetric("maturity", result.maturityScore, "Maturité");
    this.updateAdvancedMetric("health", result.healthScore, "État Sanitaire");

    // Recommandations professionnelles
    this.updateProfessionalRecommendations(result);

    // Afficher les informations commerciales (Pro)
    if (authManager.hasPermission("commercial_analysis")) {
      this.displayCommercialInfo(result);
    }

    // Sauvegarder le résultat actuel
    this.currentResult = result;

    // Faire défiler vers les résultats
    if (resultsSection) {
      resultsSection.scrollIntoView({
        behavior: "smooth",
      });
    }
  }

  // Mettre à jour une métrique avancée
  updateAdvancedMetric(type, score, label) {
    const valueElement = document.getElementById(`${type}Value`);
    const progressElement = document.getElementById(`${type}Progress`);

    if (valueElement) {
      // Déterminer le label selon le score
      let metricLabel = "Moyenne";
      if (score >= 85) metricLabel = "Excellente";
      else if (score >= 70) metricLabel = "Bonne";
      else if (score >= 50) metricLabel = "Correcte";
      else metricLabel = "Faible";

      valueElement.textContent = metricLabel;
    }

    if (progressElement) {
      progressElement.style.width = `${score}%`;

      // Animation de la barre de progression
      progressElement.style.width = "0%";
      setTimeout(() => {
        progressElement.style.width = `${score}%`;
      }, 100);
    }
  }

  // Mettre à jour les recommandations professionnelles
  updateProfessionalRecommendations(result) {
    const container = document.getElementById("recommendationList");
    if (!container) return;

    container.innerHTML = "";

    // Recommandations de récolte
    if (result.harvestRecommendation) {
      const harvestItem = document.createElement("div");
      harvestItem.className = "recommendation-item";
      harvestItem.innerHTML = `
                <span class="rec-icon">🌾</span>
                <span><strong>Récolte:</strong> ${result.harvestRecommendation.action} (${result.harvestRecommendation.reason})</span>
            `;
      container.appendChild(harvestItem);
    }

    // Recommandations de stockage
    if (result.storageRecommendation) {
      const storageItem = document.createElement("div");
      storageItem.className = "recommendation-item";
      storageItem.innerHTML = `
                <span class="rec-icon">📦</span>
                <span><strong>Stockage:</strong> ${result.storageRecommendation.temperature}, ${result.storageRecommendation.duration}</span>
            `;
      container.appendChild(storageItem);
    }

    // Recommandations marketing
    if (result.marketingAdvice) {
      const marketItem = document.createElement("div");
      marketItem.className = "recommendation-item";
      marketItem.innerHTML = `
                <span class="rec-icon">💰</span>
                <span><strong>Marché:</strong> ${result.marketingAdvice.targetMarket}</span>
            `;
      container.appendChild(marketItem);
    }

    // Défauts détectés
    if (result.defects && result.defects.length > 0) {
      result.defects.forEach((defect) => {
        const defectItem = document.createElement("div");
        defectItem.className = "recommendation-item";
        defectItem.innerHTML = `
                    <span class="rec-icon">⚠️</span>
                    <span><strong>Défaut:</strong> ${defect.type} - ${defect.recommendation}</span>
                `;
        container.appendChild(defectItem);
      });
    }
  }

  // Afficher les informations commerciales
  displayCommercialInfo(result) {
    const container = document.getElementById("commercialInfo");
    if (!container) return;

    container.innerHTML = `
            <div class="commercial-item">
                <span class="commercial-label">Grade:</span>
                <span class="commercial-value">${result.commercialLabel}</span>
            </div>
            <div class="commercial-item">
                <span class="commercial-label">Prix estimé:</span>
                <span class="commercial-value">${result.marketValue.estimatedPrice}€/kg</span>
            </div>
            <div class="commercial-item">
                <span class="commercial-label">Tendance:</span>
                <span class="commercial-value">${result.marketValue.marketTrend}</span>
            </div>
            <div class="commercial-item">
                <span class="commercial-label">Confiance:</span>
                <span class="commercial-value">${result.confidence}%</span>
            </div>
        `;
  }

  // Sauvegarder le résultat actuel
  async saveCurrentResult() {
    if (!this.currentResult) {
      this.showToast("Aucun résultat à sauvegarder", "warning");
      return;
    }

    try {
      const saved = await enhancedStorage.saveAnalysisWithPhoto(
        this.currentResult,
        this.currentFile
      );
      if (saved.success) {
        this.showToast("Résultat sauvegardé avec photo !", "success");
        this.updateUsageDisplay();
      }
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      this.showToast("Erreur lors de la sauvegarde", "error");
    }
  }

  // Réinitialiser vers l'upload
  resetToUpload() {
    // Masquer les sections
    const previewSection = document.getElementById("previewSection");
    const resultsSection = document.getElementById("resultsSection");
    const uploadSection = document.getElementById("uploadSection");

    if (previewSection) previewSection.style.display = "none";
    if (resultsSection) resultsSection.style.display = "none";
    if (uploadSection) uploadSection.style.display = "block";

    // Réinitialiser les variables
    this.currentFile = null;
    this.currentResult = null;

    // Réinitialiser l'input file
    const fileInput = document.getElementById("fileInput");
    if (fileInput) {
      fileInput.value = "";
    }

    // Faire défiler vers le haut
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Mettre à jour la prévisualisation du lot
  updateBatchPreview() {
    const files = batchAnalyzer.getBatchFiles();
    const batchGrid = document.getElementById("batchGrid");
    const batchCount = document.getElementById("batchCount");
    const batchPreview = document.getElementById("batchPreview");

    if (!batchGrid || !batchCount || !batchPreview) return;

    batchCount.textContent = files.length;

    if (files.length === 0) {
      batchPreview.style.display = "none";
      return;
    }

    batchPreview.style.display = "block";
    batchGrid.innerHTML = "";

    files.forEach((fileInfo) => {
      const fileElement = document.createElement("div");
      fileElement.className = "batch-file-item";
      fileElement.innerHTML = `
                <div class="file-preview">
                    <img src="${URL.createObjectURL(fileInfo.file)}" alt="${
        fileInfo.name
      }">
                    <div class="file-status ${fileInfo.status}">
                        ${this.getStatusIcon(fileInfo.status)}
                    </div>
                </div>
                <div class="file-info">
                    <div class="file-name">${fileInfo.name}</div>
                    <div class="file-size">${this.formatFileSize(
                      fileInfo.size
                    )}</div>
                </div>
                <button class="remove-file-btn" onclick="app.removeBatchFile('${
                  fileInfo.id
                }')">
                    ×
                </button>
            `;
      batchGrid.appendChild(fileElement);
    });
  }

  // Supprimer un fichier du lot
  removeBatchFile(fileId) {
    batchAnalyzer.removeFile(fileId);
    this.updateBatchPreview();
  }

  // Démarrer l'analyse en lot
  async startBatchAnalysis() {
    if (!authManager.hasPermission("batch_analysis")) {
      authManager.showUpgradeModal();
      return;
    }

    if (batchAnalyzer.getBatchSize() === 0) {
      this.showToast("Aucun fichier à analyser", "warning");
      return;
    }

    try {
      // Masquer la prévisualisation et afficher le progrès
      document.getElementById("batchPreview").style.display = "none";
      document.getElementById("batchProgress").style.display = "block";

      // Démarrer l'analyse
      const report = await batchAnalyzer.processBatch({
        parallel: true,
        maxConcurrent: 3,
        includeAdvanced: true,
      });

      // Sauvegarder le rapport de lot
      await enhancedStorage.saveBatchAnalysis(report);

      this.showToast("Analyse en lot terminée !", "success");
    } catch (error) {
      console.error("Erreur analyse en lot:", error);
      this.showToast("Erreur lors de l'analyse en lot", "error");
    }
  }

  // Mettre à jour le progrès de l'analyse en lot
  updateBatchProgress(progress) {
    const progressFill = document.getElementById("batchProgressFill");
    const progressText = document.getElementById("progressText");
    const currentAnalysis = document.getElementById("currentAnalysis");

    if (progressFill) {
      progressFill.style.width = `${progress.percentage}%`;
    }

    if (progressText) {
      progressText.textContent = `${progress.current} / ${progress.total}`;
    }

    if (currentAnalysis) {
      currentAnalysis.textContent = `Analyse: ${progress.currentFile}`;
    }
  }

  // Gérer la completion de l'analyse en lot
  handleBatchCompletion(report) {
    // Masquer le progrès et afficher les résultats
    document.getElementById("batchProgress").style.display = "none";
    document.getElementById("batchResults").style.display = "block";

    this.displayBatchResults(report);
  }

  // Afficher les résultats du lot
  displayBatchResults(report) {
    const container = document.getElementById("batchResults");
    if (!container) return;

    container.innerHTML = `
            <div class="batch-summary">
                <h3>📊 Résumé de l'Analyse en Lot</h3>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-label">Total analysé:</span>
                        <span class="summary-value">${
                          report.summary.successful
                        } / ${report.summary.totalFiles}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Temps total:</span>
                        <span class="summary-value">${Math.round(
                          report.summary.processingTime / 1000
                        )}s</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Score moyen:</span>
                        <span class="summary-value">${
                          report.statistics?.qualityStats?.averageScore || 0
                        }/100</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Valeur estimée:</span>
                        <span class="summary-value">${
                          report.statistics?.commercialValue
                            ?.estimatedTotalValue || 0
                        }€</span>
                    </div>
                </div>
            </div>

            <div class="batch-recommendations">
                <h4>💡 Recommandations</h4>
                <div class="recommendations-list">
                    ${
                      report.statistics?.recommendations
                        ?.map(
                          (rec) => `
                        <div class="recommendation-item ${rec.priority}">
                            <span class="rec-icon">${this.getRecommendationIcon(
                              rec.type
                            )}</span>
                            <span>${rec.message}</span>
                        </div>
                    `
                        )
                        .join("") || "<p>Aucune recommandation spécifique</p>"
                    }
                </div>
            </div>

            <div class="batch-actions">
                <button class="btn btn-primary" onclick="app.exportBatchResults()">
                    📤 Exporter le rapport
                </button>
                <button class="btn btn-secondary" onclick="app.startNewBatch()">
                    🔄 Nouveau lot
                </button>
            </div>
        `;
  }

  // Démarrer un nouveau lot
  startNewBatch() {
    batchAnalyzer.clearBatch();
    document.getElementById("batchResults").style.display = "none";
    document.getElementById("batchProgress").style.display = "none";
    document.getElementById("batchPreview").style.display = "none";
  }

  // Configuration de la gestion de l'historique
  setupHistoryManagement() {
    const historySearch = document.getElementById("historySearch");
    const historyFilter = document.getElementById("historyFilter");
    const loadMoreHistory = document.getElementById("loadMoreHistory");

    if (historySearch) {
      historySearch.addEventListener("input", this.filterHistory.bind(this));
    }

    if (historyFilter) {
      historyFilter.addEventListener("change", this.filterHistory.bind(this));
    }

    if (loadMoreHistory) {
      loadMoreHistory.addEventListener(
        "click",
        this.loadMoreHistory.bind(this)
      );
    }
  }

  // Charger l'historique
  async loadHistory() {
    try {
      const analyses = await enhancedStorage.getAnalysesWithPhotos({
        limit: 20,
        sortBy: "timestamp",
        sortOrder: "desc",
      });

      this.displayHistory(analyses);
    } catch (error) {
      console.error("Erreur chargement historique:", error);
      this.showToast("Erreur lors du chargement de l'historique", "error");
    }
  }

  // Afficher l'historique
  displayHistory(analyses) {
    const historyGrid = document.getElementById("historyGrid");
    if (!historyGrid) return;

    if (analyses.length === 0) {
      historyGrid.innerHTML = `
                <div class="history-empty">
                    <div class="empty-icon">📊</div>
                    <p>Aucune analyse dans l'historique</p>
                    <small>Vos analyses apparaîtront ici</small>
                </div>
            `;
      return;
    }

    historyGrid.innerHTML = "";

    analyses.forEach((analysis) => {
      const historyItem = document.createElement("div");
      historyItem.className = "history-item";
      historyItem.innerHTML = `
                <div class="history-image">
                    ${
                      analysis.photo && analysis.photo.thumbnail
                        ? `<img src="${analysis.photo.thumbnail}" alt="${analysis.varietyName}">`
                        : `<div class="no-image">🍎</div>`
                    }
                </div>
                <div class="history-details">
                    <h4>${analysis.varietyName}</h4>
                    <p class="history-score">Score: ${
                      analysis.overallScore
                    }/100</p>
                    <p class="history-grade">Grade: ${
                      analysis.commercialLabel || "Non classé"
                    }</p>
                    <p class="history-date">${this.formatDate(
                      new Date(analysis.timestamp)
                    )}</p>
                </div>
                <div class="history-actions">
                    <button class="btn btn-sm btn-secondary" onclick="app.viewHistoryItem(${
                      analysis.id
                    })">
                        👁️ Voir
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.deleteHistoryItem(${
                      analysis.id
                    })">
                        🗑️
                    </button>
                </div>
            `;
      historyGrid.appendChild(historyItem);
    });
  }

  // Voir un élément de l'historique
  async viewHistoryItem(analysisId) {
    try {
      const analyses = await enhancedStorage.getAnalysesWithPhotos({
        limit: 1000,
      });
      const analysis = analyses.find((a) => a.id === analysisId);

      if (analysis) {
        // Naviguer vers la page d'analyse et afficher les résultats
        this.navigateToPage("analyze");
        this.displayResults(analysis);
      }
    } catch (error) {
      console.error("Erreur affichage historique:", error);
      this.showToast("Erreur lors de l'affichage", "error");
    }
  }

  // Supprimer un élément de l'historique
  async deleteHistoryItem(analysisId) {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette analyse ?")) {
      try {
        await enhancedStorage.deleteAnalysis(analysisId);
        this.showToast("Analyse supprimée", "success");
        this.loadHistory(); // Recharger l'historique
      } catch (error) {
        console.error("Erreur suppression:", error);
        this.showToast("Erreur lors de la suppression", "error");
      }
    }
  }

  // Filtrer l'historique
  filterHistory() {
    // TODO: Implémenter le filtrage de l'historique
    console.log("Filter history");
  }

  // Charger plus d'historique
  loadMoreHistory() {
    // TODO: Implémenter la pagination
    console.log("Load more history");
  }

  // Effacer tout l'historique
  async clearHistory() {
    if (confirm("Êtes-vous sûr de vouloir effacer tout l'historique ?")) {
      try {
        // TODO: Implémenter la suppression complète
        this.showToast("Historique effacé", "success");
        this.loadHistory();
      } catch (error) {
        console.error("Erreur effacement historique:", error);
        this.showToast("Erreur lors de l'effacement", "error");
      }
    }
  }

  // Charger les données initiales
  async loadInitialData() {
    // Charger les statistiques d'usage si connecté
    if (authManager.isAuthenticated()) {
      this.updateUsageDisplay();
    }
  }

  // Mettre à jour l'interface pour utilisateur connecté
  updateUIForAuthenticatedUser() {
    this.updateUsageDisplay();

    // Mettre à jour les éléments d'interface selon les permissions
    authManager.updateUI();
  }

  // Mettre à jour l'affichage de l'usage
  updateUsageDisplay() {
    const usageStats = authManager.getUsageStats();
    if (!usageStats) return;

    const usageElement = document.querySelector('[data-usage="analyses"]');
    const usageProgress = document.getElementById("usageProgress");

    if (usageElement) {
      const limit =
        usageStats.analysesLimit === -1 ? "∞" : usageStats.analysesLimit;
      usageElement.textContent = `${usageStats.analysesUsed} / ${limit}`;
    }

    if (usageProgress && usageStats.analysesLimit !== -1) {
      const percentage =
        (usageStats.analysesUsed / usageStats.analysesLimit) * 100;
      usageProgress.style.width = `${Math.min(100, percentage)}%`;
    }
  }

  // Exporter les résultats du lot
  exportBatchResults() {
    try {
      const results = batchAnalyzer.exportResults("csv");
      this.downloadFile(results.data, results.filename, results.mimeType);
      this.showToast("Rapport exporté !", "success");
    } catch (error) {
      console.error("Erreur export:", error);
      this.showToast("Erreur lors de l'export", "error");
    }
  }

  // Télécharger un fichier
  downloadFile(data, filename, mimeType) {
    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Utilitaires
  updateElement(id, content) {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = content;
    }
  }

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

  formatFileSize(bytes) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  getStatusIcon(status) {
    const icons = {
      pending: "⏳",
      processing: "🔄",
      completed: "✅",
      error: "❌",
    };
    return icons[status] || "❓";
  }

  getRecommendationIcon(type) {
    const icons = {
      marketing: "💰",
      production: "🌱",
      storage: "📦",
      processing: "⚙️",
    };
    return icons[type] || "💡";
  }

  // Afficher une notification toast
  showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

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
}

// Instance globale de l'application
window.app = new AppleAnalyzerProApp();
