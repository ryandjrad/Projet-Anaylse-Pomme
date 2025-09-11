<?php session_start(); ?>
<?php
$user = $_SESSION["user"];
// if ($user["souscriptionId"] == "1") return header("Location: login.php");
?>
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, user-scalable=no"
    />
    <title>
      AppleAnalyzer Pro - Solution Professionnelle d'Analyse de Pommes
    </title>

    <!-- PWA Meta Tags -->
    <meta name="theme-color" content="#2c5282" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="AppleAnalyzer Pro" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="stylesheet" href="css/design-system.css" />

    <!-- Favicon -->
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

    <!-- External Libraries: chargées à la demande via js/lazy-modules.js -->

    <link rel="stylesheet" href="css/style-pro.css" />
  </head>
  <body>
    <!-- Loading Screen -->
    <div class="loading-screen" id="loadingScreen">
      <div class="loading-logo">🍎</div>
      <div class="loading-text">AppleAnalyzer Pro</div>
      <div class="loading-spinner"></div>
    </div>

    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <a
          href="index.html"
          class="logo"
          title="Revenir à la version Utilisateur"
        >
          <span class="logo-icon">🍎</span>
          <span>AppleAnalyzer Pro</span>
        </a>

        <!-- Navigation -->
        <nav class="nav-menu" id="navMenu">
          <a href="#" class="nav-item active" data-page="analyze">🔍 Analyse</a>
          <a
            href="#"
            class="nav-item"
            data-page="batch"
            data-pro="batch_analysis"
            >📦 Analyse en Lot</a
          >
          <a
            href="#"
            class="nav-item"
            data-page="dashboard"
            data-pro="advanced_analytics"
            >📊 Dashboard</a
          >
          <a href="#" class="nav-item" data-page="history">📋 Historique</a>
          <a
            href="#"
            class="nav-item"
            data-page="reports"
            data-pro="advanced_analytics"
            >📄 Rapports</a
          >
          <a href="admin.html" class="nav-item" data-pro="admin_panel"
            >👑 Admin</a
          >
          <a href="index.html" class="nav-item">↩ Utilisateur</a>
        </nav>
        <!-- User Menu -->
        <div class="user-menu" data-auth="true">
          <div class="user-info">
            <?php if($user) :?>
              <span class="user-name" data-user="name"><?= $user["firstName"] . " " . $user["lastName"]; ?></span>
              <span class="user-plan" data-plan="name"><?= $user["subscription"]["label"]?></span>
            <?php else: ?>
              <span class="user-name" data-user="name">Utilisateur</span>
              <span class="user-plan" data-plan="name">Gratuit</span>
            <?php endif?>
          </div>
          <div class="user-dropdown">
            <button class="user-avatar" onclick="toggleUserMenu()">
              <?php if($user) :?>
                <span data-user="name"><?= $user["firstName"][0] . $user["lastName"][0]; ?></span>
              <?php else: ?>
                <span data-user="name">U</span>
              <?php endif?>
            </button>
            <div class="dropdown-menu" id="userDropdown">
              <a href="#" onclick="showProfile()">👤 Profil</a>
              <a
                href="#"
                onclick="authManager.showUpgradeModal()"
                data-auth="free"
                >⭐ Passer à Pro</a
              >
              <a href="#" onclick="showSettings()">⚙️ Paramètres</a>
              <a href="php/logout.php">🚪 Déconnexion</a>
            </div>
          </div>
        </div>

        <!-- Auth Buttons -->
        <?php if(!$user) :?>
        <div class="auth-buttons" data-auth="false">
          <a
            class="btn btn-secondary"
            href="login.php"
          >
            Connexion
        </a>
          <a
            class="btn btn-primary"
            href="login.php"
          >
            Inscription
          </a>
        </div>
        <?php endif; ?>

        <div style="display: flex; align-items: center; gap: 8px">
          <button class="mobile-menu-btn" id="mobileMenuBtn">☰</button>
          <button class="btn btn-secondary btn-sm" id="themeToggle">
            🌓 Thème
          </button>
        </div>
      </div>
    </header>

    <div class="container">
      <!-- Usage Stats Bar (Pro users) -->
      <div class="usage-bar" data-auth="true" data-pro="usage_tracking">
        <div class="usage-info">
          <span
            >Analyses ce mois:
            <strong data-usage="analyses">0 / 10</strong></span
          >
          <div class="usage-progress">
            <div class="usage-fill" id="usageProgress"></div>
          </div>
        </div>
        <button
          class="btn btn-sm btn-primary"
          onclick="authManager.showUpgradeModal()"
          data-auth="free"
        >
          Augmenter la limite
        </button>
      </div>

      <!-- Page: Analyse Simple -->
      <div id="analyzePage" class="page-content active">
        <div class="page-header">
          <h1>🔍 Analyse de Pommes</h1>
          <p>Analysez la qualité de vos pommes avec notre IA avancée</p>
        </div>

        <!-- Upload Section -->
        <div class="upload-section" id="uploadSection">
          <div class="upload-area" id="uploadArea">
            <div class="upload-icon">📤</div>
            <h3>Analysez votre pomme</h3>
            <p>Glissez une image de pomme ici ou cliquez pour sélectionner</p>
            <button class="btn btn-primary" id="selectFileBtn">
              <span>📁</span> Choisir une image
            </button>
            <div class="upload-info">
              <small>Formats acceptés: JPG, PNG, WebP • Max: 5MB</small>
            </div>
          </div>
          <input
            type="file"
            id="fileInput"
            accept="image/*"
            style="display: none"
          />
        </div>

        <!-- Preview Section -->
        <div class="preview-section" id="previewSection" style="display: none">
          <div class="preview-container">
            <img id="previewImage" alt="Image à analyser" />
            <div class="preview-overlay" id="previewOverlay">
              <div class="analysis-progress">
                <div class="progress-spinner"></div>
                <p>Analyse en cours...</p>
                <div class="progress-steps">
                  <div class="step active">🔍 Détection</div>
                  <div class="step">📊 Évaluation</div>
                  <div class="step">💰 Valorisation</div>
                </div>
              </div>
            </div>
          </div>
          <div class="preview-actions">
            <button class="btn btn-secondary" id="changeImageBtn">
              <span>🔄</span> Changer d'image
            </button>
            <button class="btn btn-primary" id="analyzeBtn">
              <span>🔍</span> Analyser cette pomme
            </button>
          </div>
        </div>

        <!-- Results Section -->
        <div class="results-section" id="resultsSection" style="display: none">
          <div class="result-header">
            <div class="fruit-info">
              <span id="fruitEmoji" class="fruit-emoji">🍎</span>
              <div class="fruit-details">
                <h2 id="fruitName">Pomme</h2>
                <p id="analysisTime" class="analysis-time">
                  Analysé maintenant
                </p>
              </div>
            </div>
            <div class="score-display">
              <div class="score-circle">
                <span id="scoreValue" class="score-value">85</span>
                <span class="score-max">/100</span>
              </div>
            </div>
          </div>

          <!-- Metrics Grid -->
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-header">
                <span class="metric-icon">👁️</span>
                <span class="metric-label">Aspect Visuel</span>
              </div>
              <div class="metric-value" id="freshnessValue">Excellent</div>
              <div class="metric-progress">
                <div class="progress-bar">
                  <div class="progress-fill" id="freshnessProgress"></div>
                </div>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-header">
                <span class="metric-icon">🌱</span>
                <span class="metric-label">Maturité</span>
              </div>
              <div class="metric-value" id="maturityValue">Optimale</div>
              <div class="metric-progress">
                <div class="progress-bar">
                  <div class="progress-fill" id="maturityProgress"></div>
                </div>
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-header">
                <span class="metric-icon">🏥</span>
                <span class="metric-label">État Sanitaire</span>
              </div>
              <div class="metric-value" id="healthValue">Sain</div>
              <div class="metric-progress">
                <div class="progress-bar">
                  <div class="progress-fill" id="healthProgress"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Commercial Info (Pro) -->
          <div class="commercial-info" data-pro="commercial_analysis">
            <h3>💰 Informations Commerciales</h3>
            <div class="commercial-grid" id="commercialInfo">
              <!-- Populated by JavaScript -->
            </div>
          </div>

          <!-- Recommendations -->
          <div class="recommendations">
            <h3>💡 Recommandations Professionnelles</h3>
            <div class="recommendation-list" id="recommendationList">
              <!-- Populated by JavaScript -->
            </div>
          </div>

          <!-- Actions -->
          <div class="result-actions">
            <button class="btn btn-primary" id="saveResultBtn">
              <span>💾</span> Sauvegarder
            </button>
            <button class="btn btn-secondary" onclick="exportResult()">
              <span>📤</span> Exporter
            </button>
            <button class="btn btn-secondary" id="newAnalysisBtn">
              <span>🔄</span> Nouvelle analyse
            </button>
          </div>
        </div>
      </div>

      <!-- Page: Analyse en Lot -->
      <div id="batchPage" class="page-content" data-pro="batch_analysis">
        <div class="page-header">
          <h1>📦 Analyse en Lot</h1>
          <p>Analysez jusqu'à 50 pommes simultanément</p>
        </div>

        <!-- Batch Upload -->
        <div class="batch-upload-section">
          <div class="batch-upload-area" id="batchUploadArea">
            <div class="upload-icon">📦</div>
            <h3>Glissez plusieurs images ici</h3>
            <p>Ou cliquez pour sélectionner jusqu'à 50 images</p>
            <button class="btn btn-primary" id="selectBatchBtn">
              <span>📁</span> Sélectionner les images
            </button>
            <div class="upload-info">
              <small>Maximum 50 images • JPG, PNG, WebP • 10MB par image</small>
            </div>
          </div>
          <input
            type="file"
            id="batchFileInput"
            multiple
            accept="image/*"
            style="display: none"
          />
        </div>

        <!-- Batch Preview -->
        <div class="batch-preview" id="batchPreview" style="display: none">
          <div class="batch-header">
            <h3>Images sélectionnées (<span id="batchCount">0</span>)</h3>
            <div class="batch-actions">
              <button class="btn btn-secondary" onclick="clearBatch()">
                <span>🗑️</span> Tout effacer
              </button>
              <button class="btn btn-primary" id="analyzeBatchBtn">
                <span>🔍</span> Analyser le lot
              </button>
            </div>
          </div>
          <div class="batch-grid" id="batchGrid">
            <!-- Populated by JavaScript -->
          </div>
        </div>

        <!-- Batch Progress -->
        <div class="batch-progress" id="batchProgress" style="display: none">
          <div class="progress-header">
            <h3>Analyse en cours...</h3>
            <span id="progressText">0 / 0</span>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar">
              <div class="progress-fill" id="batchProgressFill"></div>
            </div>
          </div>
          <div class="current-analysis" id="currentAnalysis">
            Préparation...
          </div>
        </div>

        <!-- Batch Results -->
        <div class="batch-results" id="batchResults" style="display: none">
          <!-- Populated by JavaScript -->
        </div>
      </div>

      <!-- Page: Dashboard Analytics -->
      <div
        id="dashboardPage"
        class="page-content"
        data-pro="advanced_analytics"
      >
        <div class="page-header">
          <h1>📊 Dashboard Analytics</h1>
          <div class="dashboard-controls">
            <select id="periodSelector" class="form-select">
              <option value="week">Cette semaine</option>
              <option value="month" selected>Ce mois</option>
              <option value="quarter">Ce trimestre</option>
              <option value="year">Cette année</option>
            </select>
            <button class="btn btn-secondary" id="refreshDashboard">
              <span>🔄</span> Actualiser
            </button>
            <label class="toggle-switch">
              <input type="checkbox" id="autoRefreshToggle" checked />
              <span class="toggle-slider"></span>
              Auto-refresh
            </label>
          </div>
        </div>

        <!-- Dashboard Loading -->
        <div class="dashboard-loader" id="dashboardLoader">
          <div class="loader-spinner"></div>
          <p>Chargement des données...</p>
        </div>

        <!-- Dashboard Container -->
        <div class="dashboard-container" id="dashboardContainer">
          <!-- Overview Cards -->
          <div class="overview-cards">
            <div class="overview-card" id="totalAnalyses">
              <div class="card-icon">🔍</div>
              <div class="card-content">
                <div class="card-value">0</div>
                <div class="card-label">Analyses</div>
                <div class="card-change up">+0%</div>
              </div>
            </div>

            <div class="overview-card" id="averageScore">
              <div class="card-icon">⭐</div>
              <div class="card-content">
                <div class="card-value">0/100</div>
                <div class="card-label">Score Moyen</div>
                <div class="card-change up">+0%</div>
              </div>
            </div>

            <div class="overview-card" id="commercialValue">
              <div class="card-icon">💰</div>
              <div class="card-content">
                <div class="card-value">0€</div>
                <div class="card-label">Valeur Estimée</div>
                <div class="card-change up">+0%</div>
              </div>
            </div>

            <div class="overview-card" id="topVariety">
              <div class="card-icon">🍎</div>
              <div class="card-content">
                <div class="card-value">-</div>
                <div class="card-label">Variété Principale</div>
                <div class="card-subtitle">-</div>
              </div>
            </div>
          </div>

          <!-- Charts Grid -->
          <div class="charts-grid">
            <div class="chart-container">
              <h3>Évolution de la Qualité</h3>
              <canvas id="qualityTrendChart"></canvas>
            </div>

            <div class="chart-container">
              <h3>Distribution des Variétés</h3>
              <canvas id="varietyChart"></canvas>
            </div>

            <div class="chart-container">
              <h3>Grades Commerciaux</h3>
              <canvas id="gradeChart"></canvas>
            </div>

            <div class="chart-container">
              <h3>Activité par Heure</h3>
              <canvas id="timeChart"></canvas>
            </div>

            <div class="chart-container">
              <h3>Défauts les Plus Fréquents</h3>
              <canvas id="defectChart"></canvas>
            </div>
          </div>

          <!-- Insights -->
          <div class="insights-section">
            <h3>🧠 Insights Automatiques</h3>
            <div class="insights-container" id="insightsContainer">
              <!-- Populated by JavaScript -->
            </div>
          </div>

          <!-- Data Tables -->
          <div class="tables-section">
            <div class="table-container">
              <h3>📊 Analyse par Variété</h3>
              <table id="varietyTable" class="data-table">
                <thead>
                  <tr>
                    <th>Variété</th>
                    <th>Analyses</th>
                    <th>Score Moyen</th>
                    <th>Grade Principal</th>
                    <th>Valeur</th>
                    <th>Consistance</th>
                  </tr>
                </thead>
                <tbody></tbody>
              </table>
            </div>

            <div class="table-container">
              <h3>⚠️ Défauts détectés</h3>
              <table id="defectTable" class="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Occurrences</th>
                    <th>Fréquence</th>
                    <th>Gravité</th>
                    <th>Impact moyen</th>
                  </tr>
                </thead>
                <tbody></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Page: Historique -->
      <div id="historyPage" class="page-content">
        <div class="page-header">
          <h1>📋 Historique des Analyses</h1>
          <div class="history-controls">
            <div class="search-box">
              <input
                type="text"
                id="historySearch"
                placeholder="Rechercher..."
                class="form-input"
              />
              <span class="search-icon">🔍</span>
            </div>
            <select id="historyFilter" class="form-select">
              <option value="">Toutes les variétés</option>
              <option value="gala">Gala</option>
              <option value="fuji">Fuji</option>
              <option value="granny_smith">Granny Smith</option>
            </select>
            <button class="btn btn-secondary" id="clearHistoryBtn">
              <span>🗑️</span> Effacer tout
            </button>
          </div>
        </div>

        <div class="history-content" id="historyContent">
          <div class="history-grid" id="historyGrid">
            <!-- Populated by JavaScript -->
          </div>

          <div class="history-pagination">
            <button class="btn btn-secondary" id="loadMoreHistory">
              Charger plus
            </button>
          </div>
        </div>
      </div>

      <!-- Page: Rapports -->
      <div id="reportsPage" class="page-content" data-pro="advanced_analytics">
        <div class="page-header">
          <h1>📄 Génération de Rapports</h1>
          <p>Créez des rapports personnalisés pour vos analyses</p>
        </div>

        <div class="reports-content">
          <div class="report-templates">
            <div class="template-card">
              <h3>📊 Rapport Qualité</h3>
              <p>Analyse détaillée de la qualité sur une période</p>
              <button class="btn btn-primary" onclick="generateQualityReport()">
                Générer
              </button>
            </div>

            <div class="template-card">
              <h3>💰 Rapport Commercial</h3>
              <p>Évaluation commerciale et valorisation</p>
              <button
                class="btn btn-primary"
                onclick="generateCommercialReport()"
              >
                Générer
              </button>
            </div>

            <div class="template-card">
              <h3>📈 Rapport de Tendances</h3>
              <p>Évolution et prédictions</p>
              <button class="btn btn-primary" onclick="generateTrendReport()">
                Générer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Authentication -->
    <div class="modal" id="authModal">
      <div class="modal-content">
        <div class="modal-header">
          <div class="auth-tabs">
            <button
              class="auth-tab active"
              id="loginTab"
              onclick="authManager.switchAuthMode('login')"
            >
              Connexion
            </button>
            <button
              class="auth-tab"
              id="registerTab"
              onclick="authManager.switchAuthMode('register')"
            >
              Inscription
            </button>
          </div>
          <button class="close-btn" onclick="authManager.hideAuthModal()">
            &times;
          </button>
        </div>

        <!-- Login Form -->
        <form id="loginForm" class="auth-form">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" name="email" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Mot de passe</label>
            <input
              type="password"
              name="password"
              class="form-input"
              required
            />
          </div>
          <button type="submit" class="btn btn-primary btn-full">
            Se connecter
          </button>
        </form>

        <!-- Register Form -->
        <form id="registerForm" class="auth-form" style="display: none">
          <div class="form-group">
            <label class="form-label">Nom complet</label>
            <input type="text" name="name" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" name="email" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Entreprise (optionnel)</label>
            <input type="text" name="company" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Mot de passe</label>
            <input
              type="password"
              name="password"
              class="form-input"
              required
              minlength="6"
            />
          </div>
          <button type="submit" class="btn btn-primary btn-full">
            S'inscrire
          </button>
        </form>
      </div>
    </div>

    <!-- Modal: Upgrade -->
    <div class="modal" id="upgradeModal">
      <div class="modal-content modal-large">
        <div class="modal-header">
          <h2 class="modal-title">⭐ Passer à AppleAnalyzer Pro</h2>
          <button class="close-btn" onclick="closeUpgradeModal()">
            &times;
          </button>
        </div>
        <div class="subscription-plans" id="subscriptionPlans">
          <!-- Populated by JavaScript -->
        </div>
      </div>
    </div>

    <!-- Toast Container -->
    <div class="toast-container" id="toastContainer"></div>

    <!-- Scripts -->
    <script type="module">
      import "./js/enhanced-storage.js";
      // import "./js/auth-manager.js";
      import "./js/ai-engine.js";
      import "./js/advanced-apple-analyzer.js";
      import "./js/batch-analyzer.js";
      import "./js/app-pro.js";
      import "./js/worker-client.js";
      import {
        loadTF,
        loadXLSX,
        loadJsPDF,
        loadChartJS,
      } from "./js/lazy-modules.js";

      // Lazy: IA (TFJS/MobileNet) au clic sur Analyser
      const analyzeBtn = document.getElementById("analyzeBtn");
      if (analyzeBtn) {
        analyzeBtn.addEventListener(
          "click",
          async () => {
            try {
              await loadTF();
            } catch (_) {}
          },
          { once: true }
        );
      }

      // Lazy: XLSX au clic sur Import Excel (si bouton présent)
      document.addEventListener("click", async (e) => {
        const target = e.target.closest('[data-action="import-excel"]');
        if (target) {
          await loadXLSX();
        }
      });

      // Lazy: jsPDF au clic sur Export PDF
      document.addEventListener("click", async (e) => {
        const target = e.target.closest(
          '[data-action="export-pdf"], .result-actions .btn.btn-secondary'
        );
        if (target && /export/i.test(target.textContent || "")) {
          await loadJsPDF();
        }
      });

      // Lazy: Chart.js à l'ouverture du Dashboard
      const navMenu = document.getElementById("navMenu");
      if (navMenu) {
        navMenu.addEventListener("click", async (e) => {
          const item = e.target.closest('.nav-item[data-page="dashboard"]');
          if (item) {
            await loadChartJS();
          }
        });
      }

      // Initialisation
      import "./js/analytics-dashboard.js";
      import "./js/pro-init.js";
      import "./js/jwt-auth.js";
      import "./js/accessibility.js";
      import "./js/onboarding.js";

      // Enregistrement Service Worker
      if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker
            .register("/sw.js")
            .then((reg) => {
              // Mise à jour auto
              if (reg && reg.update) reg.update();
            })
            .catch(console.error);
        });
      }
    </script>
  </body>
</html>
