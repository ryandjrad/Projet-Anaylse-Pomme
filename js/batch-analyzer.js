// Système d'analyse en lot pour AppleAnalyzer Pro
class BatchAnalyzer {
    constructor() {
        this.maxBatchSize = 50;
        this.currentBatch = [];
        this.analysisResults = [];
        this.isProcessing = false;
        this.progressCallback = null;
        this.completionCallback = null;
    }

    // Ajouter des fichiers au lot
    addFiles(files) {
        const validFiles = [];
        const errors = [];

        Array.from(files).forEach((file, index) => {
            if (this.currentBatch.length >= this.maxBatchSize) {
                errors.push(`Limite de ${this.maxBatchSize} fichiers atteinte`);
                return;
            }

            if (this.validateFile(file)) {
                const batchItem = {
                    id: this.generateId(),
                    file: file,
                    name: file.name,
                    size: file.size,
                    status: 'pending',
                    result: null,
                    error: null,
                    addedAt: new Date()
                };
                this.currentBatch.push(batchItem);
                validFiles.push(batchItem);
            } else {
                errors.push(`${file.name}: Format ou taille non valide`);
            }
        });

        return {
            added: validFiles.length,
            errors: errors,
            totalInBatch: this.currentBatch.length
        };
    }

    // Valider un fichier
    validateFile(file) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        const maxSize = 10 * 1024 * 1024; // 10MB pour le batch

        return allowedTypes.includes(file.type) && file.size <= maxSize;
    }

    // Supprimer un fichier du lot
    removeFile(fileId) {
        const index = this.currentBatch.findIndex(item => item.id === fileId);
        if (index !== -1) {
            this.currentBatch.splice(index, 1);
            return true;
        }
        return false;
    }

    // Vider le lot
    clearBatch() {
        if (this.isProcessing) {
            return false; // Ne pas vider pendant le traitement
        }
        this.currentBatch = [];
        this.analysisResults = [];
        return true;
    }

    // Démarrer l'analyse du lot
    async processBatch(options = {}) {
        if (this.isProcessing) {
            throw new Error('Une analyse est déjà en cours');
        }

        if (this.currentBatch.length === 0) {
            throw new Error('Aucun fichier à analyser');
        }

        this.isProcessing = true;
        this.analysisResults = [];

        const startTime = Date.now();
        const totalFiles = this.currentBatch.length;

        try {
            // Options d'analyse
            const analysisOptions = {
                parallel: options.parallel || false,
                maxConcurrent: options.maxConcurrent || 3,
                includeAdvanced: options.includeAdvanced !== false,
                generateReport: options.generateReport !== false
            };

            if (analysisOptions.parallel) {
                await this.processParallel(analysisOptions);
            } else {
                await this.processSequential(analysisOptions);
            }

            // Générer le rapport de lot
            const batchReport = this.generateBatchReport(startTime);

            if (this.completionCallback) {
                this.completionCallback(batchReport);
            }

            return batchReport;

        } catch (error) {
            console.error('Erreur lors de l\'analyse du lot:', error);
            throw error;
        } finally {
            this.isProcessing = false;
        }
    }

    // Traitement séquentiel
    async processSequential(options) {
        for (let i = 0; i < this.currentBatch.length; i++) {
            const item = this.currentBatch[i];
            
            try {
                item.status = 'processing';
                this.updateProgress(i, this.currentBatch.length, item.name);

                const result = await advancedAppleAnalyzer.analyzeApple(item.file, {
                    batchMode: true,
                    includeAdvanced: options.includeAdvanced
                });

                item.result = result;
                item.status = 'completed';
                this.analysisResults.push({
                    ...item,
                    result: result
                });

            } catch (error) {
                item.error = error.message;
                item.status = 'error';
                console.error(`Erreur analyse ${item.name}:`, error);
            }
        }
    }

    // Traitement parallèle
    async processParallel(options) {
        const chunks = this.chunkArray(this.currentBatch, options.maxConcurrent);
        let processedCount = 0;

        for (const chunk of chunks) {
            const promises = chunk.map(async (item) => {
                try {
                    item.status = 'processing';
                    
                    const result = await advancedAppleAnalyzer.analyzeApple(item.file, {
                        batchMode: true,
                        includeAdvanced: options.includeAdvanced
                    });

                    item.result = result;
                    item.status = 'completed';
                    this.analysisResults.push({
                        ...item,
                        result: result
                    });

                } catch (error) {
                    item.error = error.message;
                    item.status = 'error';
                    console.error(`Erreur analyse ${item.name}:`, error);
                }

                processedCount++;
                this.updateProgress(processedCount, this.currentBatch.length, item.name);
            });

            await Promise.all(promises);
        }
    }

    // Diviser en chunks pour traitement parallèle
    chunkArray(array, chunkSize) {
        const chunks = [];
        for (let i = 0; i < array.length; i += chunkSize) {
            chunks.push(array.slice(i, i + chunkSize));
        }
        return chunks;
    }

    // Mettre à jour le progrès
    updateProgress(current, total, currentFile) {
        const progress = {
            current: current,
            total: total,
            percentage: Math.round((current / total) * 100),
            currentFile: currentFile,
            completed: this.analysisResults.length,
            errors: this.currentBatch.filter(item => item.status === 'error').length
        };

        if (this.progressCallback) {
            this.progressCallback(progress);
        }
    }

    // Générer le rapport de lot
    generateBatchReport(startTime) {
        const endTime = Date.now();
        const processingTime = endTime - startTime;

        const successful = this.analysisResults.filter(item => item.status === 'completed');
        const failed = this.currentBatch.filter(item => item.status === 'error');

        // Statistiques globales
        const stats = this.calculateBatchStats(successful);

        return {
            summary: {
                totalFiles: this.currentBatch.length,
                successful: successful.length,
                failed: failed.length,
                processingTime: processingTime,
                averageTimePerFile: Math.round(processingTime / this.currentBatch.length)
            },
            statistics: stats,
            results: this.analysisResults,
            errors: failed.map(item => ({
                filename: item.name,
                error: item.error
            })),
            generatedAt: new Date(),
            batchId: this.generateBatchId()
        };
    }

    // Calculer les statistiques du lot
    calculateBatchStats(successfulResults) {
        if (successfulResults.length === 0) {
            return null;
        }

        const scores = successfulResults.map(item => item.result.overallScore);
        const varieties = {};
        const grades = {};

        successfulResults.forEach(item => {
            const variety = item.result.varietyName;
            const grade = item.result.commercialGrade;

            varieties[variety] = (varieties[variety] || 0) + 1;
            grades[grade] = (grades[grade] || 0) + 1;
        });

        return {
            qualityStats: {
                averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
                minScore: Math.min(...scores),
                maxScore: Math.max(...scores),
                standardDeviation: this.calculateStandardDeviation(scores)
            },
            varietyDistribution: varieties,
            gradeDistribution: grades,
            commercialValue: this.calculateCommercialValue(successfulResults),
            recommendations: this.generateBatchRecommendations(successfulResults)
        };
    }

    // Calculer l'écart-type
    calculateStandardDeviation(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
        const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
        return Math.round(Math.sqrt(avgSquaredDiff) * 100) / 100;
    }

    // Calculer la valeur commerciale du lot
    calculateCommercialValue(results) {
        let totalValue = 0;
        let totalWeight = 0; // Estimation basée sur le nombre

        results.forEach(item => {
            const estimatedWeight = 0.2; // 200g par pomme en moyenne
            const pricePerKg = item.result.marketValue.estimatedPrice;
            totalValue += estimatedWeight * pricePerKg;
            totalWeight += estimatedWeight;
        });

        return {
            estimatedTotalValue: Math.round(totalValue * 100) / 100,
            estimatedWeight: Math.round(totalWeight * 100) / 100,
            averagePricePerKg: Math.round((totalValue / totalWeight) * 100) / 100,
            currency: 'EUR'
        };
    }

    // Générer des recommandations pour le lot
    generateBatchRecommendations(results) {
        const recommendations = [];

        // Analyse de la qualité globale
        const avgScore = results.reduce((sum, item) => sum + item.result.overallScore, 0) / results.length;
        
        if (avgScore >= 85) {
            recommendations.push({
                type: 'marketing',
                priority: 'high',
                message: 'Lot de qualité premium - Cibler les marchés haut de gamme'
            });
        } else if (avgScore >= 70) {
            recommendations.push({
                type: 'marketing',
                priority: 'medium',
                message: 'Qualité standard - Adapté pour la grande distribution'
            });
        } else {
            recommendations.push({
                type: 'processing',
                priority: 'high',
                message: 'Qualité variable - Considérer le tri ou la transformation'
            });
        }

        // Analyse des défauts récurrents
        const commonDefects = this.findCommonDefects(results);
        if (commonDefects.length > 0) {
            recommendations.push({
                type: 'production',
                priority: 'high',
                message: `Défauts récurrents détectés: ${commonDefects.join(', ')} - Revoir les pratiques`
            });
        }

        // Recommandations de stockage
        const avgHealthScore = results.reduce((sum, item) => sum + item.result.healthScore, 0) / results.length;
        if (avgHealthScore < 75) {
            recommendations.push({
                type: 'storage',
                priority: 'high',
                message: 'État sanitaire préoccupant - Stockage à surveiller de près'
            });
        }

        return recommendations;
    }

    // Trouver les défauts communs
    findCommonDefects(results) {
        const defectCounts = {};
        
        results.forEach(item => {
            if (item.result.defects) {
                item.result.defects.forEach(defect => {
                    defectCounts[defect.type] = (defectCounts[defect.type] || 0) + 1;
                });
            }
        });

        // Retourner les défauts présents dans plus de 20% des échantillons
        const threshold = results.length * 0.2;
        return Object.entries(defectCounts)
            .filter(([defect, count]) => count >= threshold)
            .map(([defect, count]) => defect);
    }

    // Exporter les résultats
    exportResults(format = 'json') {
        if (this.analysisResults.length === 0) {
            throw new Error('Aucun résultat à exporter');
        }

        const report = this.generateBatchReport(Date.now());

        switch (format.toLowerCase()) {
            case 'json':
                return this.exportJSON(report);
            case 'csv':
                return this.exportCSV(report);
            case 'excel':
                return this.exportExcel(report);
            default:
                throw new Error('Format non supporté');
        }
    }

    // Export JSON
    exportJSON(report) {
        return {
            data: JSON.stringify(report, null, 2),
            filename: `batch-analysis-${report.batchId}.json`,
            mimeType: 'application/json'
        };
    }

    // Export CSV
    exportCSV(report) {
        const headers = [
            'Fichier', 'Variété', 'Score Global', 'Score Visuel', 'Score Maturité', 
            'Score Santé', 'Grade Commercial', 'Prix Estimé', 'Confiance'
        ];

        const rows = report.results.map(item => [
            item.name,
            item.result.varietyName,
            item.result.overallScore,
            item.result.visualScore,
            item.result.maturityScore,
            item.result.healthScore,
            item.result.commercialLabel,
            item.result.marketValue.estimatedPrice,
            item.result.confidence
        ]);

        const csvContent = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        return {
            data: csvContent,
            filename: `batch-analysis-${report.batchId}.csv`,
            mimeType: 'text/csv'
        };
    }

    // Utilitaires
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    generateBatchId() {
        return 'batch_' + new Date().toISOString().slice(0, 19).replace(/[-:]/g, '');
    }

    // Getters
    getBatchSize() {
        return this.currentBatch.length;
    }

    getBatchFiles() {
        return this.currentBatch.map(item => ({
            id: item.id,
            name: item.name,
            size: item.size,
            status: item.status
        }));
    }

    getResults() {
        return this.analysisResults;
    }

    isProcessingBatch() {
        return this.isProcessing;
    }

    // Callbacks
    setProgressCallback(callback) {
        this.progressCallback = callback;
    }

    setCompletionCallback(callback) {
        this.completionCallback = callback;
    }
}

// Instance globale
window.batchAnalyzer = new BatchAnalyzer();
