// Moteur IA côté client pour l'analyse d'images de pommes
// Dépendances optionnelles: TensorFlow.js et @tensorflow-models/mobilenet via CDN

(function () {
  class AIEngine {
    constructor() {
      this.model = null;
      this.ready = false;
      this.loading = false;
    }

    async ensureReady() {
      if (this.ready) return true;
      if (this.loading) {
        // Attendre la fin d'un chargement en cours
        while (this.loading && !this.ready) {
          await new Promise((r) => setTimeout(r, 100));
        }
        return this.ready;
      }

      // Vérifier la présence de TFJS et du modèle MobileNet
      if (!window.tf || !window.mobilenet) {
        // IA non disponible (fonctionnera en mode heuristique)
        this.ready = false;
        return false;
      }

      try {
        this.loading = true;
        this.model = await mobilenet.load();
        this.ready = true;
      } catch (e) {
        console.error("Erreur chargement modèle IA:", e);
        this.ready = false;
      } finally {
        this.loading = false;
      }
      return this.ready;
    }

    async analyzeImage(file) {
      const imageBitmap = await this._loadImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = imageBitmap.width;
      canvas.height = imageBitmap.height;
      ctx.drawImage(imageBitmap, 0, 0);

      // Essayer la classification si le modèle est prêt
      let classification = null;
      if (this.ready && this.model) {
        try {
          const imageEl = await this._bitmapToImage(imageBitmap);
          classification = await this.model.classify(imageEl);
        } catch (e) {
          console.warn("Classification IA indisponible:", e);
        }
      }

      // Extraire des features basiques (heuristiques) depuis les pixels
      const {
        dominant,
        saturation,
        brightness,
        blemishRatio,
        edgeDensity,
        roundness,
      } = this._analyzePixels(ctx, canvas.width, canvas.height);

      // Déterminer si c'est une pomme via classification si possible
      let isAppleProb = 0.0;
      let topLabel = null;
      if (Array.isArray(classification) && classification.length > 0) {
        topLabel = classification[0].className?.toLowerCase() || null;
        const appleHit = classification.find((c) =>
          /apple|granny/.test((c.className || "").toLowerCase())
        );
        if (appleHit) {
          isAppleProb = Math.min(0.99, appleHit.probability || 0);
        } else {
          isAppleProb = Math.max(0.1, 1 - (classification[0].probability || 0));
        }
      } else {
        // Heuristique très simple: objets ronds avec saturation moyenne → probabilité moyenne
        isAppleProb = Math.max(
          0.2,
          Math.min(
            0.9,
            0.4 + (roundness - 0.5) * 0.6 + (saturation - 0.5) * 0.3
          )
        );
      }

      return {
        isAppleProbability: isAppleProb,
        topLabel: topLabel,
        dominantColor: dominant, // { r,g,b }
        saturation: saturation, // 0-1
        brightness: brightness, // 0-1
        blemishRatio: blemishRatio, // 0-1 portion de défauts
        edgeDensity: edgeDensity, // 0-1 densité d'arêtes
        roundness: roundness, // 0-1 forme circulaire
        width: canvas.width,
        height: canvas.height,
      };
    }

    async _loadImageBitmap(file) {
      return await createImageBitmap(file);
    }

    async _bitmapToImage(bitmap) {
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0);
      const img = new Image();
      return new Promise((resolve) => {
        img.onload = () => resolve(img);
        img.src = canvas.toDataURL("image/jpeg", 0.9);
      });
    }

    _analyzePixels(ctx, width, height) {
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;
      let rSum = 0,
        gSum = 0,
        bSum = 0;
      let count = 0;
      let blemishCount = 0;

      // Calculer gradient simple pour densité d'arêtes (Sobel approximé light)
      let edgeScore = 0;
      const w = width,
        h = height;
      const gray = new Uint8ClampedArray(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r = data[i],
            g = data[i + 1],
            b = data[i + 2];
          const v = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
          gray[y * w + x] = v;
        }
      }
      for (let y = 1; y < h - 1; y += 2) {
        // sous-échantillonnage pour vitesse
        for (let x = 1; x < w - 1; x += 2) {
          const gx = gray[y * w + (x + 1)] - gray[y * w + (x - 1)];
          const gy = gray[(y + 1) * w + x] - gray[(y - 1) * w + x];
          edgeScore += Math.abs(gx) + Math.abs(gy);
        }
      }
      const maxEdge = (255 * ((w - 2) * (h - 2))) / 4;
      const edgeDensity = Math.max(0, Math.min(1, edgeScore / maxEdge));

      // Échantillonnage parcimonieux pour stats couleur et taches
      const step = Math.max(1, Math.floor(Math.min(w, h) / 300));
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          const r = data[i],
            g = data[i + 1],
            b = data[i + 2];
          rSum += r;
          gSum += g;
          bSum += b;
          count++;
          // Détecter taches sombres vs moyenne locale simple
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (lum < 60) blemishCount++;
        }
      }
      const rAvg = rSum / count,
        gAvg = gSum / count,
        bAvg = bSum / count;
      const brightness = Math.max(
        0,
        Math.min(1, (rAvg + gAvg + bAvg) / (3 * 255))
      );
      const maxC = Math.max(rAvg, gAvg, bAvg);
      const minC = Math.min(rAvg, gAvg, bAvg);
      const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC; // 0-1 approx
      const blemishRatio = Math.max(0, Math.min(1, blemishCount / count));

      // Roundness heuristique: bord vs centre densité d'arêtes
      // Plus d'arêtes au bord et moins au centre → objet circulaire
      const centerBox = {
        x0: Math.floor(w * 0.25),
        x1: Math.floor(w * 0.75),
        y0: Math.floor(h * 0.25),
        y1: Math.floor(h * 0.75),
      };
      let centerEdges = 0,
        borderEdges = 0,
        cCount = 0,
        bCount = 0;
      for (let y = 1; y < h - 1; y += 3) {
        for (let x = 1; x < w - 1; x += 3) {
          const gx = gray[y * w + (x + 1)] - gray[y * w + (x - 1)];
          const gy = gray[(y + 1) * w + x] - gray[(y - 1) * w + x];
          const e = Math.abs(gx) + Math.abs(gy);
          if (
            x > centerBox.x0 &&
            x < centerBox.x1 &&
            y > centerBox.y0 &&
            y < centerBox.y1
          ) {
            centerEdges += e;
            cCount++;
          } else {
            borderEdges += e;
            bCount++;
          }
        }
      }
      const centerEdgeAvg = cCount ? centerEdges / cCount : 0;
      const borderEdgeAvg = bCount ? borderEdges / bCount : 0;
      const roundness = Math.max(
        0,
        Math.min(
          1,
          (borderEdgeAvg - centerEdgeAvg) / Math.max(1, borderEdgeAvg)
        )
      );

      return {
        dominant: {
          r: Math.round(rAvg),
          g: Math.round(gAvg),
          b: Math.round(bAvg),
        },
        saturation,
        brightness,
        blemishRatio,
        edgeDensity,
        roundness,
      };
    }
  }

  window.aiEngine = new AIEngine();
})();
