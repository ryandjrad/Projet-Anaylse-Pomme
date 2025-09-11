// Web Worker pour déporter les calculs d'analyse
// Reçoit des messages { type: 'analyze', file } et renvoie { type: 'result', result } avec des messages de progrès

self.onmessage = async (event) => {
  const { type, payload } = event.data || {};
  if (type === 'analyze') {
    const { file } = payload;
    try {
      // Simuler étapes de progression
      postMessage({ type: 'progress', payload: { step: 'preprocess', percentage: 10 } });

      // Import dynamique d'un module d'analyse simplifié côté worker si besoin
      // Pour rester compatible, on reproduit une partie d'analyse heuristique (pas de DOM)
      const result = await analyzeInWorker(file, (p) => {
        postMessage({ type: 'progress', payload: p });
      });

      postMessage({ type: 'result', payload: { result } });
    } catch (e) {
      postMessage({ type: 'error', payload: { message: e?.message || 'Erreur worker' } });
    }
  }
};

async function analyzeInWorker(file, onProgress) {
  // Lire le fichier en bitmap via OffscreenCanvas si disponible
  const arrayBuffer = await file.arrayBuffer();
  const blob = new Blob([arrayBuffer]);
  const imageBitmap = await createImageBitmap(blob);

  const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(imageBitmap, 0, 0);

  onProgress?.({ step: 'features', percentage: 35 });
  const features = analyzePixels(ctx, imageBitmap.width, imageBitmap.height);

  onProgress?.({ step: 'scoring', percentage: 70 });
  const metrics = {
    visual: clamp(Math.round(60 + features.brightness * 30 - features.blemishRatio * 20), 40, 98),
    maturity: clamp(Math.round(55 + features.saturation * 35 + features.roundness * 10), 40, 98),
    health: clamp(Math.round(65 + (1 - features.blemishRatio) * 30 - features.edgeDensity * 10), 40, 98)
  };
  const overall = Math.round(metrics.visual * 0.4 + metrics.maturity * 0.35 + metrics.health * 0.25);

  onProgress?.({ step: 'finalize', percentage: 90 });
  const variety = dominantToVariety(features.dominant);

  return {
    variety,
    varietyName: varietyLabel(variety),
    emoji: varietyEmoji(variety),
    overallScore: overall,
    visualScore: metrics.visual,
    maturityScore: metrics.maturity,
    healthScore: metrics.health,
    commercialGrade: gradeFromScore(overall).grade,
    commercialLabel: gradeFromScore(overall).label,
    marketValue: { estimatedPrice: Math.round((2.2 * gradeFromScore(overall).price) * 100) / 100, currency: 'EUR', unit: 'kg', marketTrend: 'stable' },
    defects: features.blemishRatio > 0.12 ? [{ type: 'défauts de surface', severity: 'modéré', impact: -Math.round(features.blemishRatio * 100) \u00d7 0.8 }] : [],
    analysisDate: new Date(),
    processingTime: Math.round(1500 + Math.random() * 800)
  };
}

function analyzePixels(ctx, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  let rSum = 0, gSum = 0, bSum = 0, n = 0, blemishCount = 0;
  const gray = new Uint8ClampedArray(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const v = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
      gray[y * width + x] = v;
    }
  }
  let edgeScore = 0;
  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const gx = gray[y * width + (x + 1)] - gray[y * width + (x - 1)];
      const gy = gray[(y + 1) * width + x] - gray[(y - 1) * width + x];
      edgeScore += Math.abs(gx) + Math.abs(gy);
    }
  }
  const maxEdge = (255 * ((width - 2) * (height - 2))) / 4;
  const edgeDensity = clamp(edgeScore / maxEdge, 0, 1);

  const step = Math.max(1, Math.floor(Math.min(width, height) / 300));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      rSum += r; gSum += g; bSum += b; n++;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (lum < 60) blemishCount++;
    }
  }
  const rAvg = rSum / n, gAvg = gSum / n, bAvg = bSum / n;
  const brightness = clamp((rAvg + gAvg + bAvg) / (3 * 255), 0, 1);
  const maxC = Math.max(rAvg, gAvg, bAvg);
  const minC = Math.min(rAvg, gAvg, bAvg);
  const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;
  const blemishRatio = clamp(blemishCount / n, 0, 1);
  const center = { x0: Math.floor(width * 0.25), x1: Math.floor(width * 0.75), y0: Math.floor(height * 0.25), y1: Math.floor(height * 0.75) };
  let cE = 0, bE = 0, cN = 0, bN = 0;
  for (let y = 1; y < height - 1; y += 3) {
    for (let x = 1; x < width - 1; x += 3) {
      const gx = gray[y * width + (x + 1)] - gray[y * width + (x - 1)];
      const gy = gray[(y + 1) * width + x] - gray[(y - 1) * width + x];
      const e = Math.abs(gx) + Math.abs(gy);
      if (x > center.x0 && x < center.x1 && y > center.y0 && y < center.y1) { cE += e; cN++; } else { bE += e; bN++; }
    }
  }
  const centerEdgeAvg = cN ? cE / cN : 0;
  const borderEdgeAvg = bN ? bE / bN : 0;
  const roundness = clamp((borderEdgeAvg - centerEdgeAvg) / Math.max(1, borderEdgeAvg), 0, 1);

  return {
    dominant: { r: Math.round(rAvg), g: Math.round(gAvg), b: Math.round(bAvg) },
    saturation,
    brightness,
    blemishRatio,
    edgeDensity,
    roundness
  };
}

function dominantToVariety({ r = 0, g = 0, b = 0 } = {}) {
  if (r >= g && r >= b) return 'gala';
  if (g >= r && g >= b) return 'granny_smith';
  return 'golden_delicious';
}

function varietyLabel(v) {
  return v === 'gala' ? 'Gala' : v === 'granny_smith' ? 'Granny Smith' : 'Golden Delicious';
}

function varietyEmoji(v) {
  return v === 'granny_smith' ? '🍏' : '🍎';
}

function gradeFromScore(score) {
  if (score >= 90) return { grade: 'extra', label: 'Extra', price: 1.0 };
  if (score >= 80) return { grade: 'classe1', label: 'Classe I', price: 0.85 };
  if (score >= 70) return { grade: 'classe2', label: 'Classe II', price: 0.65 };
  if (score >= 50) return { grade: 'industrie', label: 'Industrie', price: 0.35 };
  return { grade: 'rebut', label: 'Rebut', price: 0.0 };
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }


