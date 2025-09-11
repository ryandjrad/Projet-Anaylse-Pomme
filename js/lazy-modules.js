// Chargement dynamique des bibliothèques lourdes

export async function loadTF() {
  if (window.tf && window.mobilenet) return true;
  if (!window.tf) {
    await import(
      "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.21.0/dist/tf.min.js"
    );
  }
  if (!window.mobilenet) {
    await import(
      "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.0"
    );
  }
  return true;
}

export async function loadXLSX() {
  if (window.XLSX) return window.XLSX;
  await import(
    "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
  );
  return window.XLSX;
}

export async function loadJsPDF() {
  if (window.jspdf) return window.jspdf;
  await import(
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
  );
  return window.jspdf;
}

export async function loadChartJS() {
  if (window.Chart) return window.Chart;
  await import("https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js");
  return window.Chart;
}
