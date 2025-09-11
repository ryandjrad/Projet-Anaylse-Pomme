// Gestionnaire de stockage local pour FruitAnalyzer
class StorageManager {
    constructor() {
        this.storageKey = 'fruitAnalyzer';
        this.init();
    }

    // Initialisation du stockage
    init() {
        if (!localStorage.getItem(this.storageKey)) {
            const initialData = {
                analyses: [],
                stats: {
                    totalAnalyses: 0,
                    averageQuality: 0,
                    lastAnalysis: null
                },
                settings: {
                    language: 'fr',
                    notifications: true
                }
            };
            localStorage.setItem(this.storageKey, JSON.stringify(initialData));
        }
    }

    // Récupérer toutes les données
    getData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Erreur lors de la lecture des données:', error);
            return null;
        }
    }

    // Sauvegarder toutes les données
    saveData(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
            return false;
        }
    }

    // Ajouter une nouvelle analyse
    addAnalysis(analysis) {
        const data = this.getData();
        if (!data) return false;

        // Ajouter un ID unique et la date
        analysis.id = Date.now().toString();
        analysis.timestamp = new Date().toISOString();

        // Ajouter l'analyse au début de la liste
        data.analyses.unshift(analysis);

        // Limiter à 50 analyses maximum
        if (data.analyses.length > 50) {
            data.analyses = data.analyses.slice(0, 50);
        }

        // Mettre à jour les statistiques
        data.stats.totalAnalyses = data.analyses.length;
        data.stats.lastAnalysis = analysis.timestamp;
        
        // Calculer la qualité moyenne
        const totalQuality = data.analyses.reduce((sum, a) => sum + a.overallScore, 0);
        data.stats.averageQuality = Math.round(totalQuality / data.analyses.length);

        return this.saveData(data);
    }

    // Récupérer toutes les analyses
    getAnalyses() {
        const data = this.getData();
        return data ? data.analyses : [];
    }

    // Récupérer les statistiques
    getStats() {
        const data = this.getData();
        return data ? data.stats : {
            totalAnalyses: 0,
            averageQuality: 0,
            lastAnalysis: null
        };
    }

    // Supprimer une analyse
    deleteAnalysis(id) {
        const data = this.getData();
        if (!data) return false;

        data.analyses = data.analyses.filter(analysis => analysis.id !== id);
        
        // Mettre à jour les statistiques
        data.stats.totalAnalyses = data.analyses.length;
        if (data.analyses.length > 0) {
            const totalQuality = data.analyses.reduce((sum, a) => sum + a.overallScore, 0);
            data.stats.averageQuality = Math.round(totalQuality / data.analyses.length);
            data.stats.lastAnalysis = data.analyses[0].timestamp;
        } else {
            data.stats.averageQuality = 0;
            data.stats.lastAnalysis = null;
        }

        return this.saveData(data);
    }

    // Effacer toutes les analyses
    clearAnalyses() {
        const data = this.getData();
        if (!data) return false;

        data.analyses = [];
        data.stats = {
            totalAnalyses: 0,
            averageQuality: 0,
            lastAnalysis: null
        };

        return this.saveData(data);
    }

    // Récupérer les paramètres
    getSettings() {
        const data = this.getData();
        return data ? data.settings : {
            language: 'fr',
            notifications: true
        };
    }

    // Sauvegarder les paramètres
    saveSettings(settings) {
        const data = this.getData();
        if (!data) return false;

        data.settings = { ...data.settings, ...settings };
        return this.saveData(data);
    }

    // Exporter les données
    exportData() {
        const data = this.getData();
        if (!data) return null;

        const exportData = {
            ...data,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        return JSON.stringify(exportData, null, 2);
    }

    // Importer les données
    importData(jsonData) {
        try {
            const importedData = JSON.parse(jsonData);
            
            // Validation basique
            if (!importedData.analyses || !importedData.stats) {
                throw new Error('Format de données invalide');
            }

            return this.saveData(importedData);
        } catch (error) {
            console.error('Erreur lors de l\'importation:', error);
            return false;
        }
    }

    // Obtenir la taille du stockage utilisé
    getStorageSize() {
        const data = localStorage.getItem(this.storageKey);
        return data ? new Blob([data]).size : 0;
    }

    // Vérifier si le stockage est disponible
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }
}

// Instance globale du gestionnaire de stockage
window.storageManager = new StorageManager();