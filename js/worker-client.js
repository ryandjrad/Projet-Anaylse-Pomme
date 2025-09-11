// Client pour gérer le Web Worker d'analyse et relayer le progrès vers l'UI

export class AnalysisWorkerClient {
  constructor() {
    this.worker = null;
    this.listeners = new Set();
  }

  ensureWorker() {
    if (!this.worker) {
      this.worker = new Worker(
        new URL("./analysis-worker.js", import.meta.url),
        { type: "module" }
      );
      this.worker.onmessage = (e) => {
        const { type, payload } = e.data || {};
        this.listeners.forEach((cb) => {
          try {
            cb(type, payload);
          } catch (_) {}
        });
      };
      this.worker.onerror = (e) => {
        this.listeners.forEach((cb) => {
          try {
            cb("error", { message: e.message || "Erreur worker" });
          } catch (_) {}
        });
      };
    }
    return this.worker;
  }

  on(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  async analyze(file) {
    this.ensureWorker();
    this.worker.postMessage({ type: "analyze", payload: { file } });
  }
}

// Singleton global si nécessaire
window.analysisWorkerClient = new AnalysisWorkerClient();
