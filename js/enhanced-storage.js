// Système de stockage enrichi avec photos pour AppleAnalyzer Pro
class EnhancedStorageManager {
    constructor() {
        this.dbName = 'AppleAnalyzerPro';
        this.dbVersion = 2;
        this.db = null;
        this.maxPhotoSize = 5 * 1024 * 1024; // 5MB
        this.compressionQuality = 0.8;
        this.thumbnailSize = 150;
        this.init();
    }

    // Initialisation de la base de données IndexedDB
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => {
                console.error('Erreur ouverture IndexedDB:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('IndexedDB initialisée avec succès');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Store pour les analyses
                if (!db.objectStoreNames.contains('analyses')) {
                    const analysesStore = db.createObjectStore('analyses', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    analysesStore.createIndex('timestamp', 'timestamp', { unique: false });
                    analysesStore.createIndex('variety', 'variety', { unique: false });
                    analysesStore.createIndex('grade', 'commercialGrade', { unique: false });
                    analysesStore.createIndex('score', 'overallScore', { unique: false });
                }

                // Store pour les photos
                if (!db.objectStoreNames.contains('photos')) {
                    const photosStore = db.createObjectStore('photos', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    photosStore.createIndex('analysisId', 'analysisId', { unique: false });
                    photosStore.createIndex('timestamp', 'timestamp', { unique: false });
                }

                // Store pour les lots
                if (!db.objectStoreNames.contains('batches')) {
                    const batchesStore = db.createObjectStore('batches', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    batchesStore.createIndex('timestamp', 'timestamp', { unique: false });
                    batchesStore.createIndex('batchId', 'batchId', { unique: true });
                }

                // Store pour les paramètres utilisateur
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    }

    // Sauvegarder une analyse avec photo
    async saveAnalysisWithPhoto(analysisResult, originalFile) {
        try {
            // Traiter et compresser l'image
            const photoData = await this.processImage(originalFile);
            
            // Préparer les données d'analyse
            const analysisData = {
                ...analysisResult,
                timestamp: new Date(),
                originalFilename: originalFile.name,
                fileSize: originalFile.size,
                photoId: null // Sera mis à jour après sauvegarde photo
            };

            // Sauvegarder l'analyse
            const analysisId = await this.saveToStore('analyses', analysisData);

            // Sauvegarder la photo
            const photoRecord = {
                analysisId: analysisId,
                originalImage: photoData.original,
                thumbnail: photoData.thumbnail,
                compressedImage: photoData.compressed,
                metadata: {
                    originalSize: originalFile.size,
                    compressedSize: photoData.compressedSize,
                    compressionRatio: photoData.compressionRatio,
                    dimensions: photoData.dimensions
                },
                timestamp: new Date()
            };

            const photoId = await this.saveToStore('photos', photoRecord);

            // Mettre à jour l'analyse avec l'ID de la photo
            await this.updateAnalysis(analysisId, { photoId: photoId });

            return {
                analysisId: analysisId,
                photoId: photoId,
                success: true
            };

        } catch (error) {
            console.error('Erreur sauvegarde analyse avec photo:', error);
            throw error;
        }
    }

    // Traiter et compresser une image
    async processImage(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            img.onload = () => {
                try {
                    // Dimensions originales
                    const originalWidth = img.width;
                    const originalHeight = img.height;

                    // Calculer les nouvelles dimensions pour la compression
                    let newWidth = originalWidth;
                    let newHeight = originalHeight;
                    const maxDimension = 1200;

                    if (originalWidth > maxDimension || originalHeight > maxDimension) {
                        const ratio = Math.min(maxDimension / originalWidth, maxDimension / originalHeight);
                        newWidth = Math.round(originalWidth * ratio);
                        newHeight = Math.round(originalHeight * ratio);
                    }

                    // Image compressée
                    canvas.width = newWidth;
                    canvas.height = newHeight;
                    ctx.drawImage(img, 0, 0, newWidth, newHeight);
                    const compressedDataUrl = canvas.toDataURL('image/jpeg', this.compressionQuality);

                    // Thumbnail
                    const thumbSize = this.thumbnailSize;
                    const thumbRatio = Math.min(thumbSize / originalWidth, thumbSize / originalHeight);
                    const thumbWidth = Math.round(originalWidth * thumbRatio);
                    const thumbHeight = Math.round(originalHeight * thumbRatio);

                    canvas.width = thumbWidth;
                    canvas.height = thumbHeight;
                    ctx.drawImage(img, 0, 0, thumbWidth, thumbHeight);
                    const thumbnailDataUrl = canvas.toDataURL('image/jpeg', 0.7);

                    // Image originale (si pas trop grande)
                    let originalDataUrl = null;
                    if (file.size <= this.maxPhotoSize) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                            originalDataUrl = e.target.result;
                            
                            resolve({
                                original: originalDataUrl,
                                compressed: compressedDataUrl,
                                thumbnail: thumbnailDataUrl,
                                dimensions: {
                                    original: { width: originalWidth, height: originalHeight },
                                    compressed: { width: newWidth, height: newHeight },
                                    thumbnail: { width: thumbWidth, height: thumbHeight }
                                },
                                compressedSize: this.getDataUrlSize(compressedDataUrl),
                                compressionRatio: this.getDataUrlSize(compressedDataUrl) / file.size
                            });
                        };
                        reader.readAsDataURL(file);
                    } else {
                        resolve({
                            original: null,
                            compressed: compressedDataUrl,
                            thumbnail: thumbnailDataUrl,
                            dimensions: {
                                original: { width: originalWidth, height: originalHeight },
                                compressed: { width: newWidth, height: newHeight },
                                thumbnail: { width: thumbWidth, height: thumbHeight }
                            },
                            compressedSize: this.getDataUrlSize(compressedDataUrl),
                            compressionRatio: this.getDataUrlSize(compressedDataUrl) / file.size
                        });
                    }

                } catch (error) {
                    reject(error);
                }
            };

            img.onerror = () => reject(new Error('Impossible de charger l\'image'));

            // Charger l'image
            const reader = new FileReader();
            reader.onload = (e) => img.src = e.target.result;
            reader.readAsDataURL(file);
        });
    }

    // Calculer la taille d'un Data URL
    getDataUrlSize(dataUrl) {
        const base64 = dataUrl.split(',')[1];
        return Math.round(base64.length * 0.75); // Approximation de la taille
    }

    // Sauvegarder dans un store
    async saveToStore(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Mettre à jour une analyse
    async updateAnalysis(id, updates) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['analyses'], 'readwrite');
            const store = transaction.objectStore('analyses');
            
            const getRequest = store.get(id);
            getRequest.onsuccess = () => {
                const analysis = getRequest.result;
                if (analysis) {
                    Object.assign(analysis, updates);
                    const updateRequest = store.put(analysis);
                    updateRequest.onsuccess = () => resolve(analysis);
                    updateRequest.onerror = () => reject(updateRequest.error);
                } else {
                    reject(new Error('Analyse non trouvée'));
                }
            };
            getRequest.onerror = () => reject(getRequest.error);
        });
    }

    // Récupérer toutes les analyses avec photos
    async getAnalysesWithPhotos(options = {}) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['analyses', 'photos'], 'readonly');
            const analysesStore = transaction.objectStore('analyses');
            const photosStore = transaction.objectStore('photos');

            const analyses = [];
            let cursor;

            // Options de filtrage
            const { 
                limit = 50, 
                offset = 0, 
                sortBy = 'timestamp', 
                sortOrder = 'desc',
                variety = null,
                grade = null,
                minScore = null,
                maxScore = null,
                dateFrom = null,
                dateTo = null
            } = options;

            // Déterminer l'index à utiliser
            let request;
            if (sortBy === 'timestamp') {
                request = analysesStore.index('timestamp').openCursor(null, sortOrder === 'desc' ? 'prev' : 'next');
            } else if (sortBy === 'score') {
                request = analysesStore.index('score').openCursor(null, sortOrder === 'desc' ? 'prev' : 'next');
            } else {
                request = analysesStore.openCursor();
            }

            let count = 0;
            let skipped = 0;

            request.onsuccess = async (event) => {
                cursor = event.target.result;
                
                if (cursor && count < limit) {
                    const analysis = cursor.value;
                    
                    // Appliquer les filtres
                    if (this.matchesFilters(analysis, { variety, grade, minScore, maxScore, dateFrom, dateTo })) {
                        if (skipped < offset) {
                            skipped++;
                        } else {
                            // Récupérer la photo associée
                            try {
                                const photo = await this.getPhotoByAnalysisId(analysis.id);
                                analyses.push({
                                    ...analysis,
                                    photo: photo
                                });
                                count++;
                            } catch (error) {
                                // Analyse sans photo
                                analyses.push({
                                    ...analysis,
                                    photo: null
                                });
                                count++;
                            }
                        }
                    }
                    cursor.continue();
                } else {
                    resolve(analyses);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    // Vérifier si une analyse correspond aux filtres
    matchesFilters(analysis, filters) {
        const { variety, grade, minScore, maxScore, dateFrom, dateTo } = filters;

        if (variety && analysis.variety !== variety) return false;
        if (grade && analysis.commercialGrade !== grade) return false;
        if (minScore && analysis.overallScore < minScore) return false;
        if (maxScore && analysis.overallScore > maxScore) return false;
        if (dateFrom && new Date(analysis.timestamp) < dateFrom) return false;
        if (dateTo && new Date(analysis.timestamp) > dateTo) return false;

        return true;
    }

    // Récupérer une photo par ID d'analyse
    async getPhotoByAnalysisId(analysisId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['photos'], 'readonly');
            const store = transaction.objectStore('photos');
            const index = store.index('analysisId');
            const request = index.get(analysisId);

            request.onsuccess = () => {
                if (request.result) {
                    resolve(request.result);
                } else {
                    reject(new Error('Photo non trouvée'));
                }
            };
            request.onerror = () => reject(request.error);
        });
    }

    // Sauvegarder un lot d'analyses
    async saveBatchAnalysis(batchReport) {
        try {
            const batchData = {
                batchId: batchReport.batchId,
                summary: batchReport.summary,
                statistics: batchReport.statistics,
                results: batchReport.results.map(result => ({
                    ...result,
                    photoId: null // Les photos seront sauvegardées séparément
                })),
                timestamp: new Date(),
                type: 'batch'
            };

            const batchDbId = await this.saveToStore('batches', batchData);

            // Sauvegarder chaque analyse individuellement avec sa photo
            const savedAnalyses = [];
            for (const result of batchReport.results) {
                if (result.file && result.result) {
                    try {
                        const saved = await this.saveAnalysisWithPhoto(result.result, result.file);
                        savedAnalyses.push(saved);
                    } catch (error) {
                        console.error(`Erreur sauvegarde ${result.name}:`, error);
                    }
                }
            }

            return {
                batchId: batchDbId,
                savedAnalyses: savedAnalyses.length,
                totalAnalyses: batchReport.results.length
            };

        } catch (error) {
            console.error('Erreur sauvegarde lot:', error);
            throw error;
        }
    }

    // Récupérer les statistiques avancées
    async getAdvancedStats() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['analyses', 'batches'], 'readonly');
            const analysesStore = transaction.objectStore('analyses');
            const batchesStore = transaction.objectStore('batches');

            const stats = {
                totalAnalyses: 0,
                totalBatches: 0,
                varietyDistribution: {},
                gradeDistribution: {},
                qualityTrends: [],
                monthlyAnalyses: {},
                averageScore: 0,
                topVarieties: [],
                recentActivity: []
            };

            // Compter les analyses
            analysesStore.count().onsuccess = (event) => {
                stats.totalAnalyses = event.target.result;
            };

            // Compter les lots
            batchesStore.count().onsuccess = (event) => {
                stats.totalBatches = event.target.result;
            };

            // Analyser toutes les données
            const request = analysesStore.openCursor();
            const scores = [];

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                
                if (cursor) {
                    const analysis = cursor.value;
                    
                    // Distribution des variétés
                    const variety = analysis.varietyName || 'Inconnue';
                    stats.varietyDistribution[variety] = (stats.varietyDistribution[variety] || 0) + 1;
                    
                    // Distribution des grades
                    const grade = analysis.commercialGrade || 'non-classé';
                    stats.gradeDistribution[grade] = (stats.gradeDistribution[grade] || 0) + 1;
                    
                    // Scores pour moyenne
                    scores.push(analysis.overallScore);
                    
                    // Analyses mensuelles
                    const month = new Date(analysis.timestamp).toISOString().slice(0, 7);
                    stats.monthlyAnalyses[month] = (stats.monthlyAnalyses[month] || 0) + 1;
                    
                    cursor.continue();
                } else {
                    // Calculer la moyenne
                    if (scores.length > 0) {
                        stats.averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
                    }
                    
                    // Top variétés
                    stats.topVarieties = Object.entries(stats.varietyDistribution)
                        .sort(([,a], [,b]) => b - a)
                        .slice(0, 5)
                        .map(([variety, count]) => ({ variety, count }));
                    
                    resolve(stats);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    // Supprimer une analyse et sa photo
    async deleteAnalysis(analysisId) {
        try {
            const transaction = this.db.transaction(['analyses', 'photos'], 'readwrite');
            const analysesStore = transaction.objectStore('analyses');
            const photosStore = transaction.objectStore('photos');

            // Supprimer l'analyse
            await new Promise((resolve, reject) => {
                const request = analysesStore.delete(analysisId);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });

            // Supprimer la photo associée
            await new Promise((resolve, reject) => {
                const index = photosStore.index('analysisId');
                const request = index.openCursor(IDBKeyRange.only(analysisId));
                
                request.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor) {
                        cursor.delete();
                        cursor.continue();
                    } else {
                        resolve();
                    }
                };
                request.onerror = () => reject(request.error);
            });

            return true;
        } catch (error) {
            console.error('Erreur suppression analyse:', error);
            throw error;
        }
    }

    // Exporter toutes les données
    async exportAllData() {
        try {
            const analyses = await this.getAnalysesWithPhotos({ limit: 1000 });
            const stats = await this.getAdvancedStats();

            const exportData = {
                version: '2.0',
                exportDate: new Date().toISOString(),
                statistics: stats,
                analyses: analyses.map(analysis => ({
                    ...analysis,
                    // Exclure les images pour réduire la taille
                    photo: analysis.photo ? {
                        metadata: analysis.photo.metadata,
                        hasThumbnail: !!analysis.photo.thumbnail,
                        hasCompressed: !!analysis.photo.compressed,
                        hasOriginal: !!analysis.photo.original
                    } : null
                }))
            };

            return {
                data: JSON.stringify(exportData, null, 2),
                filename: `apple-analyzer-export-${new Date().toISOString().slice(0, 10)}.json`,
                size: JSON.stringify(exportData).length
            };

        } catch (error) {
            console.error('Erreur export données:', error);
            throw error;
        }
    }

    // Nettoyer les anciennes données
    async cleanupOldData(daysToKeep = 90) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        try {
            const transaction = this.db.transaction(['analyses', 'photos'], 'readwrite');
            const analysesStore = transaction.objectStore('analyses');
            const photosStore = transaction.objectStore('photos');

            let deletedCount = 0;

            const request = analysesStore.index('timestamp').openCursor(IDBKeyRange.upperBound(cutoffDate));
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    const analysis = cursor.value;
                    
                    // Supprimer la photo associée
                    const photoIndex = photosStore.index('analysisId');
                    const photoRequest = photoIndex.openCursor(IDBKeyRange.only(analysis.id));
                    
                    photoRequest.onsuccess = (photoEvent) => {
                        const photoCursor = photoEvent.target.result;
                        if (photoCursor) {
                            photoCursor.delete();
                        }
                    };
                    
                    // Supprimer l'analyse
                    cursor.delete();
                    deletedCount++;
                    cursor.continue();
                }
            };

            return new Promise((resolve) => {
                transaction.oncomplete = () => {
                    console.log(`${deletedCount} analyses anciennes supprimées`);
                    resolve(deletedCount);
                };
            });

        } catch (error) {
            console.error('Erreur nettoyage:', error);
            throw error;
        }
    }

    // Obtenir l'utilisation de l'espace de stockage
    async getStorageUsage() {
        try {
            const analyses = await this.getAnalysesWithPhotos({ limit: 1000 });
            let totalSize = 0;
            let photoCount = 0;

            analyses.forEach(analysis => {
                if (analysis.photo) {
                    photoCount++;
                    if (analysis.photo.metadata) {
                        totalSize += analysis.photo.metadata.compressedSize || 0;
                    }
                }
            });

            return {
                totalAnalyses: analyses.length,
                totalPhotos: photoCount,
                estimatedSize: totalSize,
                estimatedSizeMB: Math.round(totalSize / (1024 * 1024) * 100) / 100,
                averagePhotoSize: photoCount > 0 ? Math.round(totalSize / photoCount) : 0
            };

        } catch (error) {
            console.error('Erreur calcul usage stockage:', error);
            return null;
        }
    }
}

// Instance globale
window.enhancedStorage = new EnhancedStorageManager();
