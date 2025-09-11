export function registerSW() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg && reg.update) reg.update();
        })
        .catch(console.error);
    });
  }
}

registerSW();
