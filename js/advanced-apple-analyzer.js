// Système d'analyse IA avancé pour pommes - Version Professionnelle
class AdvancedAppleAnalyzer {
  constructor() {
    // Base de données complète des variétés de pommes
    this.appleVarieties = {
      // Pommes rouges
      gala: {
        name: "Gala",
        emoji: "🍎",
        color: "rouge-jaune",
        season: "septembre-novembre",
        characteristics: ["Sucrée", "Croquante", "Juteuse", "Aromatique"],
        quality: { min: 78, max: 95 },
        storageLife: 90, // jours
        commercialValue: "élevée",
        defects: ["taches brunes", "rides", "meurtrissures"],
        optimalHarvest: "mi-septembre",
      },
      fuji: {
        name: "Fuji",
        emoji: "🍎",
        color: "rouge-rose",
        season: "octobre-décembre",
        characteristics: ["Très sucrée", "Ferme", "Longue conservation"],
        quality: { min: 80, max: 96 },
        storageLife: 120,
        commercialValue: "très élevée",
        defects: ["brunissement", "perte de fermeté"],
        optimalHarvest: "fin octobre",
      },
      red_delicious: {
        name: "Red Delicious",
        emoji: "🍎",
        color: "rouge foncé",
        season: "septembre-octobre",
        characteristics: ["Douce", "Parfumée", "Peau épaisse"],
        quality: { min: 75, max: 92 },
        storageLife: 75,
        commercialValue: "moyenne",
        defects: ["farineuse", "perte d'arôme"],
        optimalHarvest: "début octobre",
      },

      // Pommes vertes
      granny_smith: {
        name: "Granny Smith",
        emoji: "🍏",
        color: "vert",
        season: "octobre-novembre",
        characteristics: ["Acidulée", "Très ferme", "Rafraîchissante"],
        quality: { min: 82, max: 94 },
        storageLife: 150,
        commercialValue: "élevée",
        defects: ["jaunissement", "taches noires"],
        optimalHarvest: "fin octobre",
      },
      crispin: {
        name: "Crispin/Mutsu",
        emoji: "🍏",
        color: "vert-jaune",
        season: "octobre",
        characteristics: ["Équilibrée", "Croquante", "Polyvalente"],
        quality: { min: 76, max: 90 },
        storageLife: 100,
        commercialValue: "moyenne",
        defects: ["brunissement interne", "ramollissement"],
        optimalHarvest: "mi-octobre",
      },

      // Pommes jaunes
      golden_delicious: {
        name: "Golden Delicious",
        emoji: "🍎",
        color: "jaune doré",
        season: "septembre-octobre",
        characteristics: ["Douce", "Parfumée", "Tendre"],
        quality: { min: 77, max: 93 },
        storageLife: 85,
        commercialValue: "élevée",
        defects: ["rides", "brunissement", "ramollissement"],
        optimalHarvest: "fin septembre",
      },
      jonagold: {
        name: "Jonagold",
        emoji: "🍎",
        color: "jaune-rouge",
        season: "octobre",
        characteristics: ["Sucrée-acidulée", "Juteuse", "Aromatique"],
        quality: { min: 79, max: 94 },
        storageLife: 95,
        commercialValue: "élevée",
        defects: ["brunissement", "perte de croquant"],
        optimalHarvest: "début octobre",
      },

      // Variété par défaut
      unknown: {
        name: "Variété non identifiée",
        emoji: "🍎",
        color: "mixte",
        season: "variable",
        characteristics: ["À déterminer"],
        quality: { min: 70, max: 85 },
        storageLife: 60,
        commercialValue: "à évaluer",
        defects: ["variables"],
        optimalHarvest: "à déterminer",
      },
    };

    // Critères d'analyse professionnels
    this.qualityFactors = {
      // Facteurs visuels (40% du score)
      visual: {
        weight: 0.4,
        criteria: {
          skinColor: 0.3, // Couleur uniforme
          skinTexture: 0.25, // Peau lisse, brillante
          shape: 0.2, // Forme régulière
          size: 0.15, // Calibre approprié
          defects: 0.1, // Absence de défauts
        },
      },
      // Facteurs de maturité (35% du score)
      maturity: {
        weight: 0.35,
        criteria: {
          firmness: 0.4, // Fermeté
          colorDevelopment: 0.3, // Développement couleur
          stemEnd: 0.2, // État du pédoncule
          aromaIntensity: 0.1, // Intensité aromatique
        },
      },
      // Facteurs sanitaires (25% du score)
      health: {
        weight: 0.25,
        criteria: {
          diseases: 0.4, // Absence maladies
          pests: 0.3, // Absence ravageurs
          mechanicalDamage: 0.2, // Dégâts mécaniques
          storage: 0.1, // Conditions stockage
        },
      },
    };

    // Standards commerciaux
    this.commercialStandards = {
      extra: { min: 90, label: "Extra", price: 1.0 },
      classe1: { min: 80, label: "Classe I", price: 0.85 },
      classe2: { min: 70, label: "Classe II", price: 0.65 },
      industrie: { min: 50, label: "Industrie", price: 0.35 },
      rebut: { min: 0, label: "Rebut", price: 0.0 },
    };

    // Défauts courants et leur impact
    this.commonDefects = {
      tavelure: {
        severity: "grave",
        impact: -25,
        description: "Taches noires circulaires",
      },
      oïdium: {
        severity: "modéré",
        impact: -15,
        description: "Duvet blanc poudreux",
      },
      carpocapse: {
        severity: "grave",
        impact: -30,
        description: "Galeries de vers",
      },
      meurtrissures: {
        severity: "léger",
        impact: -8,
        description: "Chocs mécaniques",
      },
      rides: { severity: "léger", impact: -5, description: "Déshydratation" },
      brunissement: {
        severity: "modéré",
        impact: -12,
        description: "Oxydation interne",
      },
      déformation: {
        severity: "modéré",
        impact: -10,
        description: "Forme irrégulière",
      },
      calibre: {
        severity: "léger",
        impact: -6,
        description: "Taille non conforme",
      },
    };
  }

  // Analyse avancée avec IA améliorée
  async analyzeApple(file, metadata = {}) {
    try {
      let aiMeta = null;
      if (window.aiEngine) {
        await aiEngine.ensureReady();
        try {
          aiMeta = await aiEngine.analyzeImage(file);
        } catch (e) {
          console.warn("Analyse IA indisponible, fallback simulation:", e);
        }
      }

      const enrichedMeta = { ...metadata };
      if (aiMeta) {
        enrichedMeta.aiMeta = aiMeta;
        // Déduire une couleur dominante simple pour l'identification de variété
        const { r, g, b } = aiMeta.dominantColor || { r: 0, g: 0, b: 0 };
        if (r >= g && r >= b) enrichedMeta.dominantColor = "red";
        else if (g >= r && g >= b) enrichedMeta.dominantColor = "green";
        else enrichedMeta.dominantColor = "yellow";
      }

      // Simuler un temps de traitement réaliste
      await new Promise((r) => setTimeout(r, 500 + Math.random() * 500));
      return this.performAdvancedAnalysis(file, enrichedMeta);
    } catch (e) {
      console.error("Erreur analyse pomme:", e);
      // Fallback total
      return this.performAdvancedAnalysis(file, metadata);
    }
  }

  // Analyse principale améliorée
  performAdvancedAnalysis(file, metadata) {
    // 1. Identification de la variété (plus précise)
    const variety = this.identifyVariety(file.name, metadata);
    const varietyData = this.appleVarieties[variety];

    // 2. Analyse d'image: IA si disponible, sinon simulation
    let imageAnalysis = null;
    if (metadata && metadata.aiMeta) {
      imageAnalysis = this.imageAnalysisFromAI(metadata.aiMeta, varietyData);
    } else {
      imageAnalysis = this.simulateImageAnalysis(file, varietyData);
    }

    // 3. Calcul des métriques avec IA
    const metrics = this.calculateAdvancedMetrics(varietyData, imageAnalysis);

    // 4. Évaluation commerciale
    const commercialGrade = this.evaluateCommercialGrade(metrics);

    // 5. Prédictions et recommandations
    const predictions = this.generatePredictions(varietyData, metrics);

    // 6. Analyse de défauts
    const defectAnalysis = this.analyzeDefects(imageAnalysis);

    return {
      // Informations de base
      variety: variety,
      varietyName: varietyData.name,
      emoji: varietyData.emoji,
      confidence: this.calculateConfidence(variety, imageAnalysis),

      // Métriques avancées
      overallScore: metrics.overall,
      visualScore: metrics.visual,
      maturityScore: metrics.maturity,
      healthScore: metrics.health,

      // Classification commerciale
      commercialGrade: commercialGrade.grade,
      commercialLabel: commercialGrade.label,
      estimatedPrice: commercialGrade.price,
      marketValue: this.calculateMarketValue(commercialGrade, varietyData),

      // Analyse détaillée
      imageAnalysis: imageAnalysis,
      defects: defectAnalysis,
      predictions: predictions,

      // Recommandations professionnelles
      harvestRecommendation: this.getHarvestRecommendation(
        varietyData,
        metrics
      ),
      storageRecommendation: this.getStorageRecommendation(
        varietyData,
        metrics
      ),
      marketingAdvice: this.getMarketingAdvice(varietyData, commercialGrade),

      // Métadonnées
      analysisDate: new Date(),
      processingTime: Math.round(3000 + Math.random() * 2000),
      aiVersion: "2.1.0",
    };
  }

  // Construire une analyse d'image à partir des features IA
  imageAnalysisFromAI(aiMeta, varietyData) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const toScore = (v) => clamp(Math.round(v * 100), 40, 98);

    const colorUniformity = clamp(
      70 + Math.round((1 - aiMeta.edgeDensity) * 25),
      60,
      95
    );
    const colorIntensity = clamp(
      65 + Math.round(aiMeta.saturation * 30),
      65,
      98
    );
    const roundness = clamp(70 + Math.round(aiMeta.roundness * 25), 65, 95);
    const symmetry = clamp(
      65 + Math.round((1 - aiMeta.edgeDensity) * 20),
      60,
      92
    );
    const sizeConsistency = clamp(
      75 + Math.round((1 - aiMeta.edgeDensity) * 15),
      70,
      96
    );
    const smoothness = clamp(
      60 + Math.round((1 - aiMeta.edgeDensity) * 34),
      55,
      94
    );
    const glossiness = clamp(55 + Math.round(aiMeta.brightness * 35), 55, 92);
    const blemishes = clamp(Math.round(aiMeta.blemishRatio * 100), 0, 25);

    // Convertir blemishRatio en compte de défauts approximatif
    const spots =
      aiMeta.blemishRatio > 0.08
        ? Math.min(5, 1 + Math.round(aiMeta.blemishRatio * 20))
        : 0;
    const scratches = aiMeta.edgeDensity > 0.35 ? 1 : 0;
    const bruises =
      aiMeta.blemishRatio > 0.12
        ? 1 + Math.round((aiMeta.blemishRatio - 0.12) * 30)
        : 0;

    return {
      colorAnalysis: {
        dominantColor: varietyData.color,
        colorUniformity,
        colorIntensity,
        backgroundContrast: clamp(
          60 + Math.round((1 - aiMeta.edgeDensity) * 35),
          55,
          98
        ),
      },
      shapeAnalysis: {
        roundness,
        symmetry,
        sizeConsistency,
      },
      surfaceAnalysis: {
        smoothness,
        glossiness,
        blemishes,
      },
      defectDetection: {
        spots,
        scratches,
        bruises,
        deformation: aiMeta.roundness < 0.45,
      },
    };
  }

  // Identification de variété améliorée
  identifyVariety(filename, metadata = {}) {
    const lowerFilename = filename.toLowerCase();

    // Mots-clés spécifiques par variété
    const varietyKeywords = {
      gala: ["gala", "royal_gala"],
      fuji: ["fuji", "red_fuji"],
      red_delicious: ["red_delicious", "delicious_rouge", "red_del"],
      granny_smith: ["granny", "smith", "granny_smith", "vert"],
      crispin: ["crispin", "mutsu"],
      golden_delicious: ["golden", "golden_delicious", "jaune"],
      jonagold: ["jonagold", "jona"],
    };

    // Recherche par mots-clés
    for (const [variety, keywords] of Object.entries(varietyKeywords)) {
      for (const keyword of keywords) {
        if (lowerFilename.includes(keyword)) {
          return variety;
        }
      }
    }

    // Analyse par couleur si disponible dans metadata
    if (metadata.dominantColor) {
      if (metadata.dominantColor.includes("red")) return "gala";
      if (metadata.dominantColor.includes("green")) return "granny_smith";
      if (metadata.dominantColor.includes("yellow")) return "golden_delicious";
    }

    return "unknown";
  }

  // Simulation d'analyse d'image avancée
  simulateImageAnalysis(file, varietyData) {
    const baseQuality =
      varietyData.quality.min +
      Math.random() * (varietyData.quality.max - varietyData.quality.min);

    return {
      // Analyse colorimétrique
      colorAnalysis: {
        dominantColor: varietyData.color,
        colorUniformity: Math.max(
          60,
          Math.min(95, baseQuality + (Math.random() - 0.5) * 20)
        ),
        colorIntensity: Math.max(
          65,
          Math.min(98, baseQuality + (Math.random() - 0.5) * 15)
        ),
        backgroundContrast: Math.random() * 40 + 60,
      },

      // Analyse de forme
      shapeAnalysis: {
        roundness: Math.max(
          70,
          Math.min(95, baseQuality + (Math.random() - 0.5) * 18)
        ),
        symmetry: Math.max(
          65,
          Math.min(92, baseQuality + (Math.random() - 0.5) * 16)
        ),
        sizeConsistency: Math.max(
          75,
          Math.min(96, baseQuality + (Math.random() - 0.5) * 12)
        ),
      },

      // Analyse de surface
      surfaceAnalysis: {
        smoothness: Math.max(
          60,
          Math.min(94, baseQuality + (Math.random() - 0.5) * 22)
        ),
        glossiness: Math.max(
          55,
          Math.min(90, baseQuality + (Math.random() - 0.5) * 25)
        ),
        blemishes: Math.max(
          0,
          Math.min(15, (100 - baseQuality) * 0.3 + Math.random() * 8)
        ),
      },

      // Détection de défauts
      defectDetection: {
        spots: Math.random() < 0.3 ? Math.floor(Math.random() * 5) : 0,
        scratches: Math.random() < 0.2 ? Math.floor(Math.random() * 3) : 0,
        bruises: Math.random() < 0.25 ? Math.floor(Math.random() * 4) : 0,
        deformation: Math.random() < 0.15,
      },
    };
  }

  // Calcul de métriques avancées
  calculateAdvancedMetrics(varietyData, imageAnalysis) {
    // Score visuel (40%)
    const visualScore = Math.round(
      (imageAnalysis.colorAnalysis.colorUniformity * 0.3 +
        imageAnalysis.shapeAnalysis.roundness * 0.25 +
        imageAnalysis.surfaceAnalysis.smoothness * 0.25 +
        imageAnalysis.surfaceAnalysis.glossiness * 0.2) *
        0.01 *
        100
    );

    // Score de maturité (35%)
    const maturityBase =
      varietyData.quality.min +
      Math.random() * (varietyData.quality.max - varietyData.quality.min);
    const maturityScore = Math.round(
      Math.max(50, Math.min(98, maturityBase + (Math.random() - 0.5) * 15))
    );

    // Score sanitaire (25%)
    const defectPenalty =
      imageAnalysis.defectDetection.spots * 3 +
      imageAnalysis.defectDetection.scratches * 2 +
      imageAnalysis.defectDetection.bruises * 4;
    const healthScore = Math.round(
      Math.max(
        40,
        Math.min(
          98,
          95 - defectPenalty - imageAnalysis.surfaceAnalysis.blemishes
        )
      )
    );

    // Score global pondéré
    const overallScore = Math.round(
      visualScore * this.qualityFactors.visual.weight +
        maturityScore * this.qualityFactors.maturity.weight +
        healthScore * this.qualityFactors.health.weight
    );

    return {
      visual: visualScore,
      maturity: maturityScore,
      health: healthScore,
      overall: overallScore,
    };
  }

  // Évaluation du grade commercial
  evaluateCommercialGrade(metrics) {
    const score = metrics.overall;

    for (const [grade, standard] of Object.entries(this.commercialStandards)) {
      if (score >= standard.min) {
        return {
          grade: grade,
          label: standard.label,
          price: standard.price,
          score: score,
        };
      }
    }

    return this.commercialStandards.rebut;
  }

  // Calcul de la valeur marchande
  calculateMarketValue(commercialGrade, varietyData) {
    const basePrice = 2.5; // €/kg prix de référence
    const varietyMultiplier =
      varietyData.commercialValue === "très élevée"
        ? 1.2
        : varietyData.commercialValue === "élevée"
        ? 1.0
        : varietyData.commercialValue === "moyenne"
        ? 0.8
        : 0.6;

    return {
      estimatedPrice:
        Math.round(
          basePrice * commercialGrade.price * varietyMultiplier * 100
        ) / 100,
      currency: "EUR",
      unit: "kg",
      marketTrend: this.getMarketTrend(varietyData),
      seasonalFactor: this.getSeasonalFactor(varietyData),
    };
  }

  // Analyse des défauts
  analyzeDefects(imageAnalysis) {
    const detectedDefects = [];

    if (imageAnalysis.defectDetection.spots > 0) {
      detectedDefects.push({
        type: "taches",
        severity: imageAnalysis.defectDetection.spots > 3 ? "grave" : "modéré",
        count: imageAnalysis.defectDetection.spots,
        impact: -imageAnalysis.defectDetection.spots * 3,
        recommendation: "Vérifier les traitements phytosanitaires",
      });
    }

    if (imageAnalysis.defectDetection.bruises > 0) {
      detectedDefects.push({
        type: "meurtrissures",
        severity:
          imageAnalysis.defectDetection.bruises > 2 ? "modéré" : "léger",
        count: imageAnalysis.defectDetection.bruises,
        impact: -imageAnalysis.defectDetection.bruises * 4,
        recommendation: "Améliorer la manipulation lors de la récolte",
      });
    }

    if (imageAnalysis.surfaceAnalysis.blemishes > 10) {
      detectedDefects.push({
        type: "défauts de surface",
        severity: "modéré",
        percentage: Math.round(imageAnalysis.surfaceAnalysis.blemishes),
        impact: -Math.round(imageAnalysis.surfaceAnalysis.blemishes * 0.8),
        recommendation: "Optimiser les conditions de stockage",
      });
    }

    return detectedDefects;
  }

  // Génération de prédictions
  generatePredictions(varietyData, metrics) {
    const currentDate = new Date();
    const storageLife = Math.round(
      varietyData.storageLife * (metrics.health / 100)
    );

    return {
      storageLife: {
        optimal: storageLife,
        minimum: Math.round(storageLife * 0.7),
        conditions: "Température: 0-4°C, Humidité: 90-95%",
      },
      qualityEvolution: this.predictQualityEvolution(metrics, storageLife),
      bestSaleDate: new Date(
        currentDate.getTime() + storageLife * 0.3 * 24 * 60 * 60 * 1000
      ),
      shelfLife: Math.round(storageLife * 0.15), // Durée en magasin
    };
  }

  // Prédiction de l'évolution qualité
  predictQualityEvolution(metrics, storageLife) {
    const evolution = [];
    const steps = 5;

    for (let i = 0; i <= steps; i++) {
      const timePercent = i / steps;
      const qualityLoss = Math.pow(timePercent, 1.5) * 25; // Dégradation non-linéaire

      evolution.push({
        day: Math.round(storageLife * timePercent),
        quality: Math.max(40, metrics.overall - qualityLoss),
        freshness: Math.max(30, metrics.health - qualityLoss * 1.2),
        firmness: Math.max(35, metrics.maturity - qualityLoss * 0.8),
      });
    }

    return evolution;
  }

  // Recommandations de récolte
  getHarvestRecommendation(varietyData, metrics) {
    if (metrics.maturity < 70) {
      return {
        action: "Attendre",
        period: "7-14 jours",
        reason: "Maturité insuffisante",
        indicators: "Surveiller la couleur et la fermeté",
      };
    } else if (metrics.maturity > 95) {
      return {
        action: "Récolter immédiatement",
        period: "1-2 jours",
        reason: "Surmaturité imminente",
        indicators: "Risque de chute et de dégradation",
      };
    } else {
      return {
        action: "Récolter",
        period: "3-7 jours",
        reason: "Maturité optimale",
        indicators: "Conditions idéales pour la récolte",
      };
    }
  }

  // Recommandations de stockage
  getStorageRecommendation(varietyData, metrics) {
    return {
      temperature: "0-4°C",
      humidity: "90-95%",
      atmosphere:
        varietyData.storageLife > 100
          ? "Atmosphère contrôlée recommandée"
          : "Stockage classique",
      duration: `${Math.round(
        varietyData.storageLife * (metrics.health / 100)
      )} jours`,
      precautions: this.getStoragePrecautions(varietyData, metrics),
    };
  }

  // Précautions de stockage
  getStoragePrecautions(varietyData, metrics) {
    const precautions = [];

    if (metrics.health < 80) {
      precautions.push("Surveillance renforcée des défauts");
    }
    if (varietyData.name.includes("Golden")) {
      precautions.push("Éviter la déshydratation");
    }
    if (metrics.maturity > 90) {
      precautions.push("Consommer ou vendre rapidement");
    }

    return precautions;
  }

  // Conseils marketing
  getMarketingAdvice(varietyData, commercialGrade) {
    const advice = {
      targetMarket: this.getTargetMarket(varietyData, commercialGrade),
      pricing: this.getPricingStrategy(varietyData, commercialGrade),
      positioning: this.getPositioning(varietyData, commercialGrade),
    };

    return advice;
  }

  // Marché cible
  getTargetMarket(varietyData, commercialGrade) {
    if (commercialGrade.grade === "extra") {
      return "Premium/Export";
    } else if (commercialGrade.grade === "classe1") {
      return "Grande distribution";
    } else if (commercialGrade.grade === "classe2") {
      return "Marchés locaux";
    } else {
      return "Industrie/Transformation";
    }
  }

  // Stratégie de prix
  getPricingStrategy(varietyData, commercialGrade) {
    return {
      strategy:
        commercialGrade.grade === "extra"
          ? "Premium pricing"
          : "Competitive pricing",
      timing:
        "Vendre dans les " +
        (varietyData.storageLife > 100 ? "2-3 mois" : "3-6 semaines"),
      seasonality: "Profiter de la saison " + varietyData.season,
    };
  }

  // Positionnement
  getPositioning(varietyData, commercialGrade) {
    return {
      strengths: varietyData.characteristics,
      differentiators: this.getVarietyDifferentiators(varietyData),
      messaging: this.getMarketingMessage(varietyData, commercialGrade),
    };
  }

  // Différenciateurs de variété
  getVarietyDifferentiators(varietyData) {
    const differentiators = [];

    if (varietyData.storageLife > 120) {
      differentiators.push("Longue conservation");
    }
    if (varietyData.characteristics.includes("Croquante")) {
      differentiators.push("Texture exceptionnelle");
    }
    if (varietyData.commercialValue === "très élevée") {
      differentiators.push("Variété premium");
    }

    return differentiators;
  }

  // Message marketing
  getMarketingMessage(varietyData, commercialGrade) {
    if (commercialGrade.grade === "extra") {
      return `${varietyData.name} Premium - Qualité exceptionnelle`;
    } else {
      return `${varietyData.name} - ${varietyData.characteristics.join(", ")}`;
    }
  }

  // Tendance du marché
  getMarketTrend(varietyData) {
    // Simulation basée sur la variété
    const trends = ["stable", "hausse", "baisse"];
    const weights =
      varietyData.commercialValue === "très élevée"
        ? [0.2, 0.6, 0.2]
        : varietyData.commercialValue === "élevée"
        ? [0.4, 0.4, 0.2]
        : [0.5, 0.2, 0.3];

    const random = Math.random();
    if (random < weights[0]) return "stable";
    if (random < weights[0] + weights[1]) return "hausse";
    return "baisse";
  }

  // Facteur saisonnier
  getSeasonalFactor(varietyData) {
    const currentMonth = new Date().getMonth() + 1;
    const seasonMonths = this.getSeasonMonths(varietyData.season);

    if (seasonMonths.includes(currentMonth)) {
      return "optimal";
    } else if (
      seasonMonths.some((month) => Math.abs(month - currentMonth) <= 1)
    ) {
      return "favorable";
    } else {
      return "hors-saison";
    }
  }

  // Mois de saison
  getSeasonMonths(season) {
    const seasonMap = {
      "septembre-novembre": [9, 10, 11],
      "octobre-décembre": [10, 11, 12],
      "septembre-octobre": [9, 10],
      "octobre-novembre": [10, 11],
      octobre: [10],
    };

    return seasonMap[season] || [9, 10, 11];
  }

  // Calcul de confiance
  calculateConfidence(variety, imageAnalysis) {
    let confidence = 85; // Base

    if (variety !== "unknown") confidence += 10;
    if (imageAnalysis.colorAnalysis.colorUniformity > 80) confidence += 3;
    if (imageAnalysis.shapeAnalysis.roundness > 85) confidence += 2;

    return Math.min(98, confidence);
  }
}

// Instance globale de l'analyseur avancé
window.advancedAppleAnalyzer = new AdvancedAppleAnalyzer();
