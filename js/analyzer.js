// Système d'analyse spécialisé pour les pommes
class AppleAnalyzer {
  constructor() {
    this.appleData = {
      emoji: "🍎",
      name: "Pomme",
      varieties: {
        red: {
          name: "Rouge",
          emoji: "🍎",
          quality: { min: 75, max: 95 },
          characteristics: ["Sucrée", "Croquante", "Juteuse"],
        },
        green: {
          name: "Verte",
          emoji: "🍏",
          quality: { min: 70, max: 90 },
          characteristics: ["Acidulée", "Ferme", "Rafraîchissante"],
        },
        yellow: {
          name: "Jaune",
          emoji: "🍎",
          quality: { min: 72, max: 88 },
          characteristics: ["Douce", "Parfumée", "Tendre"],
        },
        default: {
          name: "Mixte",
          emoji: "🍎",
          quality: { min: 70, max: 92 },
          characteristics: ["Équilibrée", "Savoureuse"],
        },
      },
      baseRecommendations: [
        {
          icon: "🍽️",
          text: "Consommez dans les 3-5 jours pour une fraîcheur optimale",
        },
        {
          icon: "🌡️",
          text: "Conservez à température ambiante ou au réfrigérateur",
        },
        { icon: "💧", text: "Rincez avant consommation" },
        { icon: "🥗", text: "Excellente source de fibres et vitamines" },
      ],
    };

    this.qualityLevels = {
      excellent: { min: 85, label: "Excellente", color: "#10b981" },
      good: { min: 70, label: "Bonne", color: "#f59e0b" },
      average: { min: 50, label: "Moyenne", color: "#ef4444" },
      poor: { min: 0, label: "Faible", color: "#dc2626" },
    };

    // Critères d'analyse spécifiques aux pommes
    this.analysisFactors = {
      freshness: {
        indicators: ["brillance", "fermeté", "absence de rides"],
        weights: { visual: 0.4, texture: 0.4, aroma: 0.2 },
      },
      maturity: {
        indicators: [
          "couleur uniforme",
          "facilité de détachement",
          "arôme développé",
        ],
        weights: { color: 0.5, firmness: 0.3, aroma: 0.2 },
      },
      health: {
        indicators: ["absence de taches", "peau intacte", "pas de moisissures"],
        weights: { surface: 0.6, integrity: 0.3, defects: 0.1 },
      },
    };
  }

  // Analyser une image de pomme (essaie l'IA si disponible, sinon simulation)
  async analyzeImage(file) {
    try {
      let aiMeta = null;
      if (window.aiEngine) {
        await aiEngine.ensureReady();
        try {
          aiMeta = await aiEngine.analyzeImage(file);
        } catch (e) {
          console.warn("IA basique indisponible, fallback simulation:", e);
        }
      }

      // Petit délai pour un ressenti utilisateur fluide
      await new Promise((r) => setTimeout(r, 300 + Math.random() * 400));
      return this.performAppleAnalysis(file, aiMeta);
    } catch (e) {
      console.error("Erreur analyse basique:", e);
      return this.performAppleAnalysis(file, null);
    }
  }

  // Effectuer l'analyse spécialisée pour pommes
  performAppleAnalysis(file, aiMeta) {
    const variety = this.detectAppleVariety(file.name, aiMeta);
    const varietyData = this.appleData.varieties[variety];

    // Générer des métriques spécifiques aux pommes
    const metrics = aiMeta
      ? this.generateAppleMetricsFromAI(varietyData, aiMeta)
      : this.generateAppleMetrics(varietyData);

    // Calculer le score global avec pondération spéciale pommes
    const overallScore = Math.round(
      metrics.freshness * 0.4 + metrics.maturity * 0.35 + metrics.health * 0.25
    );

    // Déterminer le niveau de qualité
    const qualityLevel = this.getQualityLevel(overallScore);

    // Analyse avancée spécifique aux pommes
    const advancedAnalysis = this.performAdvancedAppleAnalysis(
      metrics,
      variety
    );

    return {
      fruitType: "pomme",
      fruitName: `Pomme ${varietyData.name}`,
      fruitEmoji: varietyData.emoji,
      variety: variety,
      varietyName: varietyData.name,
      characteristics: varietyData.characteristics,
      overallScore: overallScore,
      qualityLevel: qualityLevel,
      metrics: {
        freshness: {
          score: metrics.freshness,
          label: this.getMetricLabel(metrics.freshness, "freshness"),
          description: this.getAppleMetricDescription(
            metrics.freshness,
            "freshness",
            variety
          ),
        },
        maturity: {
          score: metrics.maturity,
          label: this.getMetricLabel(metrics.maturity, "maturity"),
          description: this.getAppleMetricDescription(
            metrics.maturity,
            "maturity",
            variety
          ),
        },
        health: {
          score: metrics.health,
          label: this.getMetricLabel(metrics.health, "health"),
          description: this.getAppleMetricDescription(
            metrics.health,
            "health",
            variety
          ),
        },
      },
      recommendations: this.generateAppleRecommendations(
        varietyData,
        metrics,
        variety
      ),
      advancedAnalysis: advancedAnalysis,
      analysisDate: new Date(),
      confidence:
        aiMeta && typeof aiMeta.isAppleProbability === "number"
          ? Math.max(
              50,
              Math.min(98, Math.round(60 + aiMeta.isAppleProbability * 35))
            )
          : Math.round(88 + Math.random() * 8), // 88-96% par défaut
    };
  }

  // Détecter la variété de pomme basée sur le nom du fichier et les infos IA
  detectAppleVariety(filename, aiMeta) {
    const lowerFilename = filename.toLowerCase();

    // Chercher des indicateurs de variété spécifiques
    const varietyKeywords = {
      red: [
        "red",
        "rouge",
        "gala",
        "fuji",
        "red_delicious",
        "royal",
        "crimson",
      ],
      green: ["green", "vert", "granny", "smith", "pippin", "crispin"],
      yellow: [
        "yellow",
        "jaune",
        "golden",
        "delicious",
        "jonagold",
        "braeburn",
      ],
    };

    for (const [variety, keywords] of Object.entries(varietyKeywords)) {
      for (const keyword of keywords) {
        if (lowerFilename.includes(keyword)) {
          return variety;
        }
      }
    }
    // Si IA disponible, déterminer par couleur dominante RGB
    if (aiMeta && aiMeta.dominantColor) {
      const { r = 0, g = 0, b = 0 } = aiMeta.dominantColor;
      if (r >= g && r >= b) return "red";
      if (g >= r && g >= b) return "green";
      return "yellow";
    }

    return "default";
  }

  // Générer des métriques à partir des features IA basiques
  generateAppleMetricsFromAI(varietyData, aiMeta) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const freshness = clamp(
      Math.round(
        60 +
          (aiMeta.brightness || 0) * 40 -
          (aiMeta.blemishRatio || 0) * 20 -
          (aiMeta.edgeDensity || 0) * 10
      ),
      0,
      100
    );
    const maturity = clamp(
      Math.round(
        55 + (aiMeta.saturation || 0) * 40 + (aiMeta.roundness || 0) * 10
      ),
      0,
      100
    );
    const health = clamp(
      Math.round(
        65 +
          (1 - (aiMeta.blemishRatio || 0)) * 35 -
          (aiMeta.edgeDensity || 0) * 10
      ),
      0,
      100
    );
    return { freshness, maturity, health };
  }

  // Générer des métriques spécifiques aux pommes
  generateAppleMetrics(varietyData) {
    const baseScore =
      varietyData.quality.min +
      Math.random() * (varietyData.quality.max - varietyData.quality.min);

    // Variation plus fine pour les pommes (±12 points)
    const variation = 12;

    // Corrélations réalistes entre métriques pour les pommes
    const freshnessBase = Math.max(
      0,
      Math.min(100, Math.round(baseScore + (Math.random() - 0.5) * variation))
    );

    // La maturité est souvent corrélée à la fraîcheur pour les pommes
    const maturityBase = Math.max(
      0,
      Math.min(
        100,
        Math.round(freshnessBase + (Math.random() - 0.5) * (variation * 0.8))
      )
    );

    // La santé est généralement élevée pour les pommes bien conservées
    const healthBase = Math.max(
      0,
      Math.min(
        100,
        Math.round(baseScore + (Math.random() - 0.3) * (variation * 0.6))
      )
    );

    return {
      freshness: freshnessBase,
      maturity: maturityBase,
      health: healthBase,
    };
  }

  // Analyse avancée spécifique aux pommes
  performAdvancedAppleAnalysis(metrics, variety) {
    const analysis = {
      textureAnalysis: this.analyzeAppleTexture(metrics),
      flavorProfile: this.predictFlavorProfile(variety, metrics),
      storageRecommendations: this.getStorageRecommendations(metrics),
      nutritionalHighlights: this.getAppleNutrition(),
      bestUses: this.getBestUses(variety, metrics),
    };

    return analysis;
  }

  // Analyser la texture de la pomme
  analyzeAppleTexture(metrics) {
    if (metrics.freshness >= 85 && metrics.maturity >= 80) {
      return {
        level: "Croquante",
        description: "Texture ferme et juteuse, parfaite pour croquer",
      };
    } else if (metrics.freshness >= 70) {
      return {
        level: "Ferme",
        description: "Bonne tenue, idéale pour la cuisson et consommation",
      };
    } else if (metrics.freshness >= 50) {
      return {
        level: "Tendre",
        description: "Texture plus molle, parfaite pour compotes et purées",
      };
    } else {
      return {
        level: "Molle",
        description: "Texture compromise, utilisation limitée",
      };
    }
  }

  // Prédire le profil de saveur
  predictFlavorProfile(variety, metrics) {
    const profiles = {
      red: { base: "Sucrée", notes: ["miel", "vanille"] },
      green: { base: "Acidulée", notes: ["citron", "fraîcheur"] },
      yellow: { base: "Douce", notes: ["poire", "floral"] },
      default: { base: "Équilibrée", notes: ["fruité", "classique"] },
    };

    const profile = profiles[variety];
    const intensity =
      metrics.maturity >= 80
        ? "Intense"
        : metrics.maturity >= 60
        ? "Modérée"
        : "Légère";

    return {
      primary: profile.base,
      intensity: intensity,
      notes: profile.notes,
      description: `Saveur ${profile.base.toLowerCase()} d'intensité ${intensity.toLowerCase()}`,
    };
  }

  // Recommandations de stockage
  getStorageRecommendations(metrics) {
    if (metrics.freshness >= 85) {
      return {
        method: "Température ambiante",
        duration: "5-7 jours",
        details:
          "Peut être conservée à température ambiante, réfrigérateur pour prolonger",
      };
    } else if (metrics.freshness >= 70) {
      return {
        method: "Réfrigérateur",
        duration: "3-5 jours",
        details: "Conservation au réfrigérateur recommandée",
      };
    } else {
      return {
        method: "Consommation rapide",
        duration: "1-2 jours",
        details: "À consommer rapidement ou utiliser en cuisson",
      };
    }
  }

  // Informations nutritionnelles des pommes
  getAppleNutrition() {
    return {
      calories: 52,
      fiber: "2.4g",
      vitaminC: "4.6mg",
      potassium: "107mg",
      antioxidants: "Élevé",
      benefits: ["Digestion", "Santé cardiaque", "Contrôle glycémique"],
    };
  }

  // Meilleures utilisations selon la variété et qualité
  getBestUses(variety, metrics) {
    const uses = [];

    if (metrics.freshness >= 80) {
      uses.push("Consommation directe", "Salades de fruits");
    }

    if (metrics.maturity >= 75) {
      uses.push("Jus frais", "Smoothies");
    }

    if (variety === "green" || metrics.health >= 70) {
      uses.push("Tartes", "Compotes");
    }

    if (metrics.freshness < 70) {
      uses.push("Cuisson", "Purées", "Confitures");
    }

    return uses.length > 0 ? uses : ["Consommation générale"];
  }

  // Obtenir le niveau de qualité
  getQualityLevel(score) {
    if (score >= this.qualityLevels.excellent.min) return "excellent";
    if (score >= this.qualityLevels.good.min) return "good";
    if (score >= this.qualityLevels.average.min) return "average";
    return "poor";
  }

  // Obtenir le label d'une métrique
  getMetricLabel(score, type) {
    const labels = {
      freshness: {
        excellent: "Excellente",
        good: "Bonne",
        average: "Correcte",
        poor: "Faible",
      },
      maturity: {
        excellent: "Parfaite",
        good: "Bonne",
        average: "Acceptable",
        poor: "Inadéquate",
      },
      health: {
        excellent: "Très bon",
        good: "Bon",
        average: "Moyen",
        poor: "Préoccupant",
      },
    };

    const level = this.getQualityLevel(score);
    return labels[type][level];
  }

  // Descriptions spécifiques aux pommes
  getAppleMetricDescription(score, type, variety) {
    const descriptions = {
      freshness: {
        excellent: "Pomme très fraîche, peau brillante et chair ferme",
        good: "Fraîcheur satisfaisante, encore croquante",
        average: "Fraîcheur limitée, texture plus tendre",
        poor: "Fraîcheur compromise, chair molle",
      },
      maturity: {
        excellent: "Maturité parfaite, saveurs pleinement développées",
        good: "Bien mûre, prête à déguster",
        average: "Maturité acceptable, peut gagner en saveur",
        poor: "Pas assez mûre ou trop mûre",
      },
      health: {
        excellent: "Aucun défaut, pomme parfaitement saine",
        good: "État sanitaire excellent",
        average: "Quelques imperfections mineures sur la peau",
        poor: "Défauts visibles, inspection nécessaire",
      },
    };

    const level = this.getQualityLevel(score);
    return descriptions[type][level];
  }

  // Générer des recommandations spécifiques aux pommes
  generateAppleRecommendations(varietyData, metrics, variety) {
    let recommendations = [...this.appleData.baseRecommendations];

    // Recommandations basées sur la variété
    if (variety === "green") {
      recommendations.push({
        icon: "🥧",
        text: "Excellente pour les tartes et desserts cuisinés",
      });
    } else if (variety === "red") {
      recommendations.push({
        icon: "🍎",
        text: "Parfaite pour la consommation directe",
      });
    }

    // Recommandations basées sur les métriques
    if (metrics.freshness < 70) {
      recommendations.unshift({
        icon: "⚠️",
        text: "Consommez rapidement ou utilisez en cuisson",
      });
    }

    if (metrics.maturity < 60) {
      recommendations.unshift({
        icon: "⏰",
        text: "Laissez mûrir 2-3 jours à température ambiante",
      });
    }

    if (metrics.health < 70) {
      recommendations.unshift({
        icon: "🔍",
        text: "Vérifiez l'absence de taches avant consommation",
      });
    }

    // Limiter à 5 recommandations maximum
    return recommendations.slice(0, 5);
  }
}

// Instance globale de l'analyseur de pommes
window.fruitAnalyzer = new AppleAnalyzer();
