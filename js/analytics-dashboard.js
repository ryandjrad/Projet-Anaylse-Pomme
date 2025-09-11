// Dashboard Analytics pour AppleAnalyzer Pro
class AnalyticsDashboard {
  constructor() {
    this.charts = {};
    this.currentPeriod = "month";
    this.currentView = "overview";
    this.refreshInterval = null;
    this.autoRefresh = true;
    this.init();
  }

  // Initialisation
  async init() {
    this.setupEventListeners();
    await this.loadDashboard();
    this.startAutoRefresh();
  }

  // Charger le dashboard
  async loadDashboard() {
    try {
      // Vérifier les permissions
      if (!authManager.hasPermission("advanced_analytics")) {
        this.showUpgradePrompt();
        return;
      }

      this.showLoading(true);

      // Lazy load Chart.js si nécessaire
      if (!window.Chart) {
        const mod = await import("./lazy-modules.js");
        if (mod && mod.loadChartJS) {
          await mod.loadChartJS();
        }
      }

      // Charger les données
      const data = await this.fetchAnalyticsData();

      // Mettre à jour l'interface
      this.updateOverviewCards(data.overview);
      this.renderCharts(data);
      this.updateTables(data);
      this.updateInsights(data.insights);

      this.showLoading(false);
    } catch (error) {
      console.error("Erreur chargement dashboard:", error);
      this.showError("Erreur lors du chargement des données");
    }
  }

  // Récupérer les données analytiques
  async fetchAnalyticsData() {
    const analyses = await enhancedStorage.getAnalysesWithPhotos({
      limit: 1000,
      sortBy: "timestamp",
      sortOrder: "desc",
    });

    const stats = await enhancedStorage.getAdvancedStats();

    return this.processAnalyticsData(analyses, stats);
  }

  // Traiter les données pour l'analytics
  processAnalyticsData(analyses, stats) {
    const now = new Date();
    const periodData = this.filterByPeriod(analyses, this.currentPeriod);

    return {
      overview: this.calculateOverviewMetrics(periodData, analyses),
      qualityTrends: this.calculateQualityTrends(periodData),
      varietyAnalysis: this.calculateVarietyAnalysis(periodData),
      gradeDistribution: this.calculateGradeDistribution(periodData),
      timeAnalysis: this.calculateTimeAnalysis(periodData),
      defectAnalysis: this.calculateDefectAnalysis(periodData),
      commercialAnalysis: this.calculateCommercialAnalysis(periodData),
      insights: this.generateInsights(periodData, analyses),
      predictions: this.generatePredictions(periodData),
      comparisons: this.calculatePeriodComparisons(analyses),
    };
  }

  // Filtrer par période
  filterByPeriod(analyses, period) {
    const now = new Date();
    let startDate;

    switch (period) {
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "quarter":
        const quarter = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), quarter * 3, 1);
        break;
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        return analyses;
    }

    return analyses.filter(
      (analysis) => new Date(analysis.timestamp) >= startDate
    );
  }

  // Calculer les métriques d'aperçu
  calculateOverviewMetrics(periodData, allData) {
    const totalAnalyses = periodData.length;
    const avgScore =
      totalAnalyses > 0
        ? Math.round(
            periodData.reduce((sum, a) => sum + a.overallScore, 0) /
              totalAnalyses
          )
        : 0;

    // Calcul des tendances
    const previousPeriod = this.getPreviousPeriodData(allData);
    const previousTotal = previousPeriod.length;
    const previousAvgScore =
      previousTotal > 0
        ? Math.round(
            previousPeriod.reduce((sum, a) => sum + a.overallScore, 0) /
              previousTotal
          )
        : 0;

    // Calculs commerciaux
    const commercialValue = this.calculateTotalCommercialValue(periodData);
    const topVariety = this.getTopVariety(periodData);
    const qualityDistribution = this.getQualityDistribution(periodData);

    return {
      totalAnalyses: {
        value: totalAnalyses,
        change: this.calculatePercentageChange(totalAnalyses, previousTotal),
        trend: totalAnalyses >= previousTotal ? "up" : "down",
      },
      averageScore: {
        value: avgScore,
        change: this.calculatePercentageChange(avgScore, previousAvgScore),
        trend: avgScore >= previousAvgScore ? "up" : "down",
      },
      commercialValue: {
        value: commercialValue.total,
        currency: "EUR",
        change: commercialValue.change,
        trend: commercialValue.trend,
      },
      topVariety: {
        name: topVariety.name,
        count: topVariety.count,
        percentage: Math.round((topVariety.count / totalAnalyses) * 100),
      },
      qualityDistribution: qualityDistribution,
      efficiency: {
        analysesPerDay: Math.round(totalAnalyses / this.getPeriodDays()),
        avgProcessingTime: this.calculateAvgProcessingTime(periodData),
      },
    };
  }

  // Calculer les tendances qualité
  calculateQualityTrends(data) {
    const trends = [];
    const groupedByDay = this.groupByDay(data);

    Object.entries(groupedByDay).forEach(([date, analyses]) => {
      const avgScore =
        analyses.reduce((sum, a) => sum + a.overallScore, 0) / analyses.length;
      trends.push({
        date: date,
        averageScore: Math.round(avgScore),
        count: analyses.length,
        visualScore: Math.round(
          analyses.reduce((sum, a) => sum + a.visualScore, 0) / analyses.length
        ),
        maturityScore: Math.round(
          analyses.reduce((sum, a) => sum + a.maturityScore, 0) /
            analyses.length
        ),
        healthScore: Math.round(
          analyses.reduce((sum, a) => sum + a.healthScore, 0) / analyses.length
        ),
      });
    });

    return trends.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  // Analyser les variétés
  calculateVarietyAnalysis(data) {
    const varieties = {};

    data.forEach((analysis) => {
      const variety = analysis.varietyName || "Inconnue";
      if (!varieties[variety]) {
        varieties[variety] = {
          name: variety,
          count: 0,
          totalScore: 0,
          scores: [],
          grades: {},
          commercialValue: 0,
        };
      }

      varieties[variety].count++;
      varieties[variety].totalScore += analysis.overallScore;
      varieties[variety].scores.push(analysis.overallScore);

      const grade = analysis.commercialGrade || "non-classé";
      varieties[variety].grades[grade] =
        (varieties[variety].grades[grade] || 0) + 1;

      if (analysis.marketValue && analysis.marketValue.estimatedPrice) {
        varieties[variety].commercialValue +=
          analysis.marketValue.estimatedPrice * 0.2; // 200g par pomme
      }
    });

    // Calculer les statistiques pour chaque variété
    Object.values(varieties).forEach((variety) => {
      variety.averageScore = Math.round(variety.totalScore / variety.count);
      variety.minScore = Math.min(...variety.scores);
      variety.maxScore = Math.max(...variety.scores);
      variety.consistency = this.calculateConsistency(variety.scores);
      variety.topGrade =
        Object.entries(variety.grades).sort(([, a], [, b]) => b - a)[0]?.[0] ||
        "non-classé";
    });

    return Object.values(varieties)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  // Distribution des grades
  calculateGradeDistribution(data) {
    const grades = {};
    let totalValue = 0;

    data.forEach((analysis) => {
      const grade = analysis.commercialGrade || "non-classé";
      if (!grades[grade]) {
        grades[grade] = {
          count: 0,
          percentage: 0,
          averageScore: 0,
          totalScore: 0,
          value: 0,
        };
      }

      grades[grade].count++;
      grades[grade].totalScore += analysis.overallScore;

      if (analysis.marketValue && analysis.marketValue.estimatedPrice) {
        const value = analysis.marketValue.estimatedPrice * 0.2;
        grades[grade].value += value;
        totalValue += value;
      }
    });

    // Calculer les pourcentages et moyennes
    Object.values(grades).forEach((grade) => {
      grade.percentage = Math.round((grade.count / data.length) * 100);
      grade.averageScore = Math.round(grade.totalScore / grade.count);
      grade.valuePercentage =
        totalValue > 0 ? Math.round((grade.value / totalValue) * 100) : 0;
    });

    return grades;
  }

  // Analyse temporelle
  calculateTimeAnalysis(data) {
    const hourly = new Array(24).fill(0);
    const daily = {};
    const monthly = {};

    data.forEach((analysis) => {
      const date = new Date(analysis.timestamp);
      const hour = date.getHours();
      const dayKey = date.toISOString().split("T")[0];
      const monthKey = date.toISOString().slice(0, 7);

      hourly[hour]++;
      daily[dayKey] = (daily[dayKey] || 0) + 1;
      monthly[monthKey] = (monthly[monthKey] || 0) + 1;
    });

    return {
      hourlyDistribution: hourly.map((count, hour) => ({ hour, count })),
      dailyTrend: Object.entries(daily).map(([date, count]) => ({
        date,
        count,
      })),
      monthlyTrend: Object.entries(monthly).map(([month, count]) => ({
        month,
        count,
      })),
      peakHour: hourly.indexOf(Math.max(...hourly)),
      peakDay: Object.entries(daily).sort(([, a], [, b]) => b - a)[0],
    };
  }

  // Analyse des défauts
  calculateDefectAnalysis(data) {
    const defects = {};
    let totalDefects = 0;

    data.forEach((analysis) => {
      if (analysis.defects && analysis.defects.length > 0) {
        analysis.defects.forEach((defect) => {
          if (!defects[defect.type]) {
            defects[defect.type] = {
              type: defect.type,
              count: 0,
              severity: defect.severity,
              impact: 0,
              affectedAnalyses: 0,
            };
          }
          defects[defect.type].count++;
          defects[defect.type].impact += Math.abs(defect.impact || 0);
          totalDefects++;
        });
      }
    });

    // Calculer les statistiques
    Object.values(defects).forEach((defect) => {
      defect.frequency = Math.round((defect.count / data.length) * 100);
      defect.averageImpact = Math.round(defect.impact / defect.count);
    });

    return {
      defectTypes: Object.values(defects).sort((a, b) => b.count - a.count),
      totalDefects: totalDefects,
      defectRate: Math.round((totalDefects / data.length) * 100),
      mostCommon: Object.values(defects).sort((a, b) => b.count - a.count)[0],
    };
  }

  // Analyse commerciale
  calculateCommercialAnalysis(data) {
    let totalValue = 0;
    let totalWeight = 0;
    const priceRanges = {
      premium: { min: 3, max: Infinity, count: 0, value: 0 },
      standard: { min: 2, max: 3, count: 0, value: 0 },
      economy: { min: 0, max: 2, count: 0, value: 0 },
    };

    data.forEach((analysis) => {
      if (analysis.marketValue && analysis.marketValue.estimatedPrice) {
        const price = analysis.marketValue.estimatedPrice;
        const weight = 0.2; // 200g par pomme
        const value = price * weight;

        totalValue += value;
        totalWeight += weight;

        // Classer par gamme de prix
        Object.entries(priceRanges).forEach(([range, config]) => {
          if (price >= config.min && price < config.max) {
            config.count++;
            config.value += value;
          }
        });
      }
    });

    return {
      totalValue: Math.round(totalValue * 100) / 100,
      totalWeight: Math.round(totalWeight * 100) / 100,
      averagePrice:
        totalWeight > 0
          ? Math.round((totalValue / totalWeight) * 100) / 100
          : 0,
      priceRanges: priceRanges,
      profitability: this.calculateProfitability(data),
    };
  }

  // Générer des insights
  generateInsights(periodData, allData) {
    const insights = [];

    // Insight sur la qualité
    const avgScore =
      periodData.reduce((sum, a) => sum + a.overallScore, 0) /
      periodData.length;
    if (avgScore > 85) {
      insights.push({
        type: "positive",
        title: "Excellente qualité",
        message: `Score moyen de ${Math.round(
          avgScore
        )}/100 - Vos pommes sont de qualité premium`,
        action: "Valorisez cette qualité sur les marchés haut de gamme",
      });
    } else if (avgScore < 70) {
      insights.push({
        type: "warning",
        title: "Qualité à améliorer",
        message: `Score moyen de ${Math.round(
          avgScore
        )}/100 - Marge d'amélioration`,
        action: "Analysez les défauts récurrents et optimisez vos pratiques",
      });
    }

    // Insight sur les tendances
    const trends = this.calculateQualityTrends(periodData);
    if (trends.length >= 7) {
      const recentTrend = this.calculateTrendDirection(trends.slice(-7));
      if (recentTrend === "improving") {
        insights.push({
          type: "positive",
          title: "Tendance positive",
          message: "La qualité s'améliore ces derniers jours",
          action: "Continuez sur cette lancée",
        });
      } else if (recentTrend === "declining") {
        insights.push({
          type: "warning",
          title: "Tendance préoccupante",
          message: "La qualité diminue ces derniers jours",
          action: "Vérifiez vos conditions de stockage et de manipulation",
        });
      }
    }

    // Insight sur les variétés
    const varieties = this.calculateVarietyAnalysis(periodData);
    const topVariety = varieties[0];
    if (topVariety && topVariety.averageScore > 90) {
      insights.push({
        type: "info",
        title: "Variété performante",
        message: `${topVariety.name} excelle avec ${topVariety.averageScore}/100`,
        action: "Considérez augmenter la production de cette variété",
      });
    }

    // Insight sur les défauts
    const defectAnalysis = this.calculateDefectAnalysis(periodData);
    if (defectAnalysis.defectRate > 30) {
      insights.push({
        type: "warning",
        title: "Taux de défauts élevé",
        message: `${defectAnalysis.defectRate}% des analyses montrent des défauts`,
        action: "Revoyez vos pratiques de production et stockage",
      });
    }

    return insights;
  }

  // Générer des prédictions
  generatePredictions(data) {
    const predictions = [];

    // Prédiction de qualité
    const qualityTrend = this.calculateQualityTrends(data);
    if (qualityTrend.length >= 5) {
      const futureQuality = this.predictFutureQuality(qualityTrend);
      predictions.push({
        type: "quality",
        title: "Évolution qualité",
        prediction: `Score prévu: ${futureQuality.score}/100`,
        confidence: futureQuality.confidence,
        timeframe: "7 prochains jours",
      });
    }

    // Prédiction de volume
    const volumeTrend = this.calculateVolumeTrend(data);
    predictions.push({
      type: "volume",
      title: "Volume d'analyses",
      prediction: `${volumeTrend.predicted} analyses prévues`,
      confidence: volumeTrend.confidence,
      timeframe: "Semaine prochaine",
    });

    return predictions;
  }

  // Mettre à jour les cartes d'aperçu
  updateOverviewCards(overview) {
    // Total analyses
    this.updateCard("totalAnalyses", {
      value: overview.totalAnalyses.value,
      change: overview.totalAnalyses.change,
      trend: overview.totalAnalyses.trend,
    });

    // Score moyen
    this.updateCard("averageScore", {
      value: overview.averageScore.value + "/100",
      change: overview.averageScore.change,
      trend: overview.averageScore.trend,
    });

    // Valeur commerciale
    this.updateCard("commercialValue", {
      value: overview.commercialValue.value + "€",
      change: overview.commercialValue.change,
      trend: overview.commercialValue.trend,
    });

    // Variété principale
    this.updateCard("topVariety", {
      value: overview.topVariety.name,
      subtitle: `${overview.topVariety.count} analyses (${overview.topVariety.percentage}%)`,
    });
  }

  // Mettre à jour une carte
  updateCard(cardId, data) {
    const card = document.getElementById(cardId);
    if (!card) return;

    const valueElement = card.querySelector(".card-value");
    const changeElement = card.querySelector(".card-change");
    const subtitleElement = card.querySelector(".card-subtitle");

    if (valueElement) valueElement.textContent = data.value;
    if (subtitleElement && data.subtitle)
      subtitleElement.textContent = data.subtitle;

    if (changeElement && data.change !== undefined) {
      const changeText =
        data.change > 0 ? `+${data.change}%` : `${data.change}%`;
      changeElement.textContent = changeText;
      changeElement.className = `card-change ${data.trend}`;
    }
  }

  // Rendre les graphiques
  renderCharts(data) {
    this.renderQualityTrendChart(data.qualityTrends);
    this.renderVarietyChart(data.varietyAnalysis);
    this.renderGradeChart(data.gradeDistribution);
    this.renderTimeChart(data.timeAnalysis);
    this.renderDefectChart(data.defectAnalysis);
  }

  // Graphique des tendances qualité
  renderQualityTrendChart(trends) {
    const ctx = document.getElementById("qualityTrendChart");
    if (!ctx) return;

    if (this.charts.qualityTrend) {
      this.charts.qualityTrend.destroy();
    }

    this.charts.qualityTrend = new Chart(ctx, {
      type: "line",
      data: {
        labels: trends.map((t) => new Date(t.date).toLocaleDateString("fr-FR")),
        datasets: [
          {
            label: "Score Global",
            data: trends.map((t) => t.averageScore),
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59, 130, 246, 0.1)",
            tension: 0.4,
          },
          {
            label: "Score Visuel",
            data: trends.map((t) => t.visualScore),
            borderColor: "#10b981",
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            tension: 0.4,
          },
          {
            label: "Score Maturité",
            data: trends.map((t) => t.maturityScore),
            borderColor: "#f59e0b",
            backgroundColor: "rgba(245, 158, 11, 0.1)",
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "Évolution de la Qualité",
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
          },
        },
      },
    });
  }

  // Graphique des variétés
  renderVarietyChart(varieties) {
    const ctx = document.getElementById("varietyChart");
    if (!ctx) return;

    if (this.charts.variety) {
      this.charts.variety.destroy();
    }

    const top5 = varieties.slice(0, 5);

    this.charts.variety = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: top5.map((v) => v.name),
        datasets: [
          {
            data: top5.map((v) => v.count),
            backgroundColor: [
              "#3b82f6",
              "#10b981",
              "#f59e0b",
              "#ef4444",
              "#8b5cf6",
            ],
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "Distribution des Variétés",
          },
          legend: {
            position: "bottom",
          },
        },
      },
    });
  }

  // Graphique des grades
  renderGradeChart(grades) {
    const ctx = document.getElementById("gradeChart");
    if (!ctx) return;

    if (this.charts.grade) {
      this.charts.grade.destroy();
    }

    const gradeOrder = ["extra", "classe1", "classe2", "industrie", "rebut"];
    const orderedGrades = gradeOrder.filter((grade) => grades[grade]);

    this.charts.grade = new Chart(ctx, {
      type: "bar",
      data: {
        labels: orderedGrades.map((grade) =>
          grades[grade] ? grade.charAt(0).toUpperCase() + grade.slice(1) : ""
        ),
        datasets: [
          {
            label: "Nombre",
            data: orderedGrades.map((grade) => grades[grade]?.count || 0),
            backgroundColor: [
              "#10b981", // Extra - vert
              "#3b82f6", // Classe I - bleu
              "#f59e0b", // Classe II - orange
              "#ef4444", // Industrie - rouge
              "#6b7280", // Rebut - gris
            ],
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "Distribution des Grades Commerciaux",
          },
        },
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }

  // Graphique temporel
  renderTimeChart(timeData) {
    const ctx = document.getElementById("timeChart");
    if (!ctx) return;

    if (this.charts.time) {
      this.charts.time.destroy();
    }

    this.charts.time = new Chart(ctx, {
      type: "bar",
      data: {
        labels: timeData.hourlyDistribution.map((h) => `${h.hour}h`),
        datasets: [
          {
            label: "Analyses par heure",
            data: timeData.hourlyDistribution.map((h) => h.count),
            backgroundColor: "rgba(59, 130, 246, 0.6)",
            borderColor: "#3b82f6",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "Répartition Horaire des Analyses",
          },
        },
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }

  // Graphique des défauts
  renderDefectChart(defectData) {
    const ctx = document.getElementById("defectChart");
    if (!ctx) return;

    if (this.charts.defect) {
      this.charts.defect.destroy();
    }

    const top5Defects = defectData.defectTypes.slice(0, 5);

    this.charts.defect = new Chart(ctx, {
      type: "bar",
      data: {
        labels: top5Defects.map((d) => d.type),
        datasets: [
          {
            label: "Fréquence (%)",
            data: top5Defects.map((d) => d.frequency),
            backgroundColor: "rgba(239, 68, 68, 0.6)",
            borderColor: "#ef4444",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "Défauts les Plus Fréquents",
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
          },
        },
        indexAxis: "y",
      },
    });
  }

  // Mettre à jour les tableaux
  updateTables(data) {
    this.updateVarietyTable(data.varietyAnalysis);
    this.updateDefectTable(data.defectAnalysis.defectTypes);
  }

  // Tableau des variétés
  updateVarietyTable(varieties) {
    const tbody = document.querySelector("#varietyTable tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    varieties.slice(0, 10).forEach((variety) => {
      const row = document.createElement("tr");
      row.innerHTML = `
                <td>${variety.name}</td>
                <td>${variety.count}</td>
                <td>${variety.averageScore}/100</td>
                <td>${variety.topGrade}</td>
                <td>${variety.commercialValue.toFixed(2)}€</td>
                <td>
                    <div class="consistency-bar">
                        <div class="consistency-fill" style="width: ${
                          variety.consistency
                        }%"></div>
                    </div>
                    ${variety.consistency}%
                </td>
            `;
      tbody.appendChild(row);
    });
  }

  // Tableau des défauts
  updateDefectTable(defects) {
    const tbody = document.querySelector("#defectTable tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    defects.slice(0, 10).forEach((defect) => {
      const row = document.createElement("tr");
      row.innerHTML = `
                <td>${defect.type}</td>
                <td>${defect.count}</td>
                <td>${defect.frequency}%</td>
                <td>
                    <span class="severity-badge ${defect.severity}">
                        ${defect.severity}
                    </span>
                </td>
                <td>${defect.averageImpact}</td>
            `;
      tbody.appendChild(row);
    });
  }

  // Mettre à jour les insights
  updateInsights(insights) {
    const container = document.getElementById("insightsContainer");
    if (!container) return;

    container.innerHTML = "";

    insights.forEach((insight) => {
      const insightElement = document.createElement("div");
      insightElement.className = `insight-card ${insight.type}`;
      insightElement.innerHTML = `
                <div class="insight-header">
                    <h4>${insight.title}</h4>
                    <span class="insight-icon">${this.getInsightIcon(
                      insight.type
                    )}</span>
                </div>
                <p class="insight-message">${insight.message}</p>
                <p class="insight-action"><strong>Action:</strong> ${
                  insight.action
                }</p>
            `;
      container.appendChild(insightElement);
    });
  }

  // Obtenir l'icône d'insight
  getInsightIcon(type) {
    const icons = {
      positive: "✅",
      warning: "⚠️",
      info: "ℹ️",
      negative: "❌",
    };
    return icons[type] || "ℹ️";
  }

  // Utilitaires de calcul
  calculatePercentageChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  calculateConsistency(scores) {
    if (scores.length < 2) return 100;

    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance =
      scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) /
      scores.length;
    const stdDev = Math.sqrt(variance);

    // Convertir en pourcentage de consistance (100 - coefficient de variation)
    const cv = (stdDev / mean) * 100;
    return Math.max(0, Math.round(100 - cv));
  }

  getPeriodDays() {
    switch (this.currentPeriod) {
      case "week":
        return 7;
      case "month":
        return 30;
      case "quarter":
        return 90;
      case "year":
        return 365;
      default:
        return 30;
    }
  }

  // Grouper les données par jour
  groupByDay(data) {
    const grouped = {};
    data.forEach((analysis) => {
      const date = new Date(analysis.timestamp).toISOString().split("T")[0];
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(analysis);
    });
    return grouped;
  }

  // Calculer la valeur commerciale totale
  calculateTotalCommercialValue(data) {
    let total = 0;
    data.forEach((analysis) => {
      if (analysis.marketValue && analysis.marketValue.estimatedPrice) {
        total += analysis.marketValue.estimatedPrice * 0.2; // 200g par pomme
      }
    });
    return {
      total: Math.round(total * 100) / 100,
      change: 0, // À calculer avec période précédente
      trend: "stable",
    };
  }

  // Obtenir la variété principale
  getTopVariety(data) {
    const varieties = {};
    data.forEach((analysis) => {
      const variety = analysis.varietyName || "Inconnue";
      varieties[variety] = (varieties[variety] || 0) + 1;
    });

    const sorted = Object.entries(varieties).sort(([, a], [, b]) => b - a);
    return sorted.length > 0
      ? { name: sorted[0][0], count: sorted[0][1] }
      : { name: "Aucune", count: 0 };
  }

  // Obtenir la distribution qualité
  getQualityDistribution(data) {
    const distribution = {
      excellent: 0, // 90-100
      good: 0, // 80-89
      average: 0, // 70-79
      poor: 0, // <70
    };

    data.forEach((analysis) => {
      const score = analysis.overallScore;
      if (score >= 90) distribution.excellent++;
      else if (score >= 80) distribution.good++;
      else if (score >= 70) distribution.average++;
      else distribution.poor++;
    });

    return distribution;
  }

  // Calculer le temps de traitement moyen
  calculateAvgProcessingTime(data) {
    if (data.length === 0) return 0;
    const total = data.reduce(
      (sum, analysis) => sum + (analysis.processingTime || 3000),
      0
    );
    return Math.round(total / data.length / 1000); // en secondes
  }

  // Obtenir les données de la période précédente
  getPreviousPeriodData(allData) {
    const now = new Date();
    let startDate, endDate;

    switch (this.currentPeriod) {
      case "week":
        endDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "month":
        endDate = new Date(now.getFullYear(), now.getMonth(), 1);
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        break;
      case "quarter":
        const quarter = Math.floor(now.getMonth() / 3);
        endDate = new Date(now.getFullYear(), quarter * 3, 1);
        startDate = new Date(now.getFullYear(), (quarter - 1) * 3, 1);
        break;
      case "year":
        endDate = new Date(now.getFullYear(), 0, 1);
        startDate = new Date(now.getFullYear() - 1, 0, 1);
        break;
      default:
        return [];
    }

    return allData.filter((analysis) => {
      const date = new Date(analysis.timestamp);
      return date >= startDate && date < endDate;
    });
  }

  // Calculer la rentabilité
  calculateProfitability(data) {
    // Simulation de calcul de rentabilité
    const revenue = data.reduce((sum, analysis) => {
      if (analysis.marketValue && analysis.marketValue.estimatedPrice) {
        return sum + analysis.marketValue.estimatedPrice * 0.2;
      }
      return sum;
    }, 0);

    const estimatedCosts = data.length * 0.1; // 0.1€ par analyse
    const profit = revenue - estimatedCosts;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

    return {
      revenue: Math.round(revenue * 100) / 100,
      costs: Math.round(estimatedCosts * 100) / 100,
      profit: Math.round(profit * 100) / 100,
      margin: Math.round(margin),
    };
  }

  // Calculer la direction de tendance
  calculateTrendDirection(trends) {
    if (trends.length < 3) return "stable";

    const scores = trends.map((t) => t.averageScore);
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));

    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const diff = secondAvg - firstAvg;
    if (diff > 2) return "improving";
    if (diff < -2) return "declining";
    return "stable";
  }

  // Prédire la qualité future
  predictFutureQuality(trends) {
    if (trends.length < 3) {
      return { score: 75, confidence: 50 };
    }

    const scores = trends.map((t) => t.averageScore);
    const recentScores = scores.slice(-5); // 5 derniers points
    const avgRecent =
      recentScores.reduce((a, b) => a + b, 0) / recentScores.length;

    // Calcul de tendance simple
    const trend = this.calculateTrendDirection(trends.slice(-5));
    let predictedScore = avgRecent;

    if (trend === "improving") {
      predictedScore += 2;
    } else if (trend === "declining") {
      predictedScore -= 2;
    }

    predictedScore = Math.max(40, Math.min(100, Math.round(predictedScore)));

    return {
      score: predictedScore,
      confidence: Math.min(85, 60 + recentScores.length * 5),
    };
  }

  // Calculer la tendance de volume
  calculateVolumeTrend(data) {
    const dailyVolumes = this.groupByDay(data);
    const volumes = Object.values(dailyVolumes).map((day) => day.length);

    if (volumes.length === 0) {
      return { predicted: 0, confidence: 0 };
    }

    const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    const predicted = Math.round(avgVolume * 7); // Prédiction pour une semaine

    return {
      predicted: predicted,
      confidence: Math.min(80, volumes.length * 10),
    };
  }

  // Calculer les comparaisons de période
  calculatePeriodComparisons(allData) {
    const currentPeriod = this.filterByPeriod(allData, this.currentPeriod);
    const previousPeriod = this.getPreviousPeriodData(allData);

    return {
      current: {
        analyses: currentPeriod.length,
        avgScore:
          currentPeriod.length > 0
            ? Math.round(
                currentPeriod.reduce((sum, a) => sum + a.overallScore, 0) /
                  currentPeriod.length
              )
            : 0,
      },
      previous: {
        analyses: previousPeriod.length,
        avgScore:
          previousPeriod.length > 0
            ? Math.round(
                previousPeriod.reduce((sum, a) => sum + a.overallScore, 0) /
                  previousPeriod.length
              )
            : 0,
      },
    };
  }

  // Configuration des écouteurs d'événements
  setupEventListeners() {
    // Sélecteur de période
    const periodSelector = document.getElementById("periodSelector");
    if (periodSelector) {
      periodSelector.addEventListener("change", (e) => {
        this.currentPeriod = e.target.value;
        this.loadDashboard();
      });
    }

    // Bouton de rafraîchissement
    const refreshBtn = document.getElementById("refreshDashboard");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        this.loadDashboard();
      });
    }

    // Toggle auto-refresh
    const autoRefreshToggle = document.getElementById("autoRefreshToggle");
    if (autoRefreshToggle) {
      autoRefreshToggle.addEventListener("change", (e) => {
        this.autoRefresh = e.target.checked;
        if (this.autoRefresh) {
          this.startAutoRefresh();
        } else {
          this.stopAutoRefresh();
        }
      });
    }
  }

  // Démarrer le rafraîchissement automatique
  startAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }

    if (this.autoRefresh) {
      this.refreshInterval = setInterval(() => {
        this.loadDashboard();
      }, 5 * 60 * 1000); // 5 minutes
    }
  }

  // Arrêter le rafraîchissement automatique
  stopAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  // Afficher le chargement
  showLoading(show) {
    const loader = document.getElementById("dashboardLoader");
    if (loader) {
      loader.style.display = show ? "flex" : "none";
    }
  }

  // Afficher une erreur
  showError(message) {
    if (window.app && window.app.showToast) {
      window.app.showToast(message, "error");
    } else {
      console.error(message);
    }
  }

  // Afficher le prompt de mise à niveau
  showUpgradePrompt() {
    const container = document.getElementById("dashboardContainer");
    if (container) {
      container.innerHTML = `
                <div class="upgrade-prompt">
                    <div class="upgrade-icon">📊</div>
                    <h2>Dashboard Analytics Pro</h2>
                    <p>Accédez à des analyses avancées, des graphiques détaillés et des insights personnalisés.</p>
                    <div class="upgrade-features">
                        <div class="feature">✓ Graphiques interactifs</div>
                        <div class="feature">✓ Analyses prédictives</div>
                        <div class="feature">✓ Rapports personnalisés</div>
                        <div class="feature">✓ Insights automatiques</div>
                    </div>
                    <button class="btn btn-primary" onclick="authManager.showUpgradeModal()">
                        Passer à Pro
                    </button>
                </div>
            `;
    }
  }

  // Exporter les données du dashboard
  async exportDashboardData(format = "json") {
    try {
      const data = await this.fetchAnalyticsData();

      switch (format.toLowerCase()) {
        case "json":
          return this.exportJSON(data);
        case "csv":
          return this.exportCSV(data);
        case "pdf":
          return this.exportPDF(data);
        default:
          throw new Error("Format non supporté");
      }
    } catch (error) {
      console.error("Erreur export dashboard:", error);
      throw error;
    }
  }

  // Export JSON
  exportJSON(data) {
    const exportData = {
      period: this.currentPeriod,
      generatedAt: new Date().toISOString(),
      overview: data.overview,
      insights: data.insights,
      predictions: data.predictions,
    };

    return {
      data: JSON.stringify(exportData, null, 2),
      filename: `dashboard-${this.currentPeriod}-${new Date()
        .toISOString()
        .slice(0, 10)}.json`,
      mimeType: "application/json",
    };
  }

  // Export CSV
  exportCSV(data) {
    const headers = [
      "Date",
      "Score Global",
      "Score Visuel",
      "Score Maturité",
      "Score Santé",
      "Nombre Analyses",
    ];
    const rows = data.qualityTrends.map((trend) => [
      trend.date,
      trend.averageScore,
      trend.visualScore,
      trend.maturityScore,
      trend.healthScore,
      trend.count,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    return {
      data: csvContent,
      filename: `dashboard-trends-${new Date().toISOString().slice(0, 10)}.csv`,
      mimeType: "text/csv",
    };
  }

  // Nettoyer les ressources
  destroy() {
    this.stopAutoRefresh();

    // Détruire les graphiques
    Object.values(this.charts).forEach((chart) => {
      if (chart && chart.destroy) {
        chart.destroy();
      }
    });

    this.charts = {};
  }
}

// Instance globale
window.analyticsDashboard = new AnalyticsDashboard();
