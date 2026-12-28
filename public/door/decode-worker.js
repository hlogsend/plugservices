/* QR decoding off the main thread, for phones without a built-in detector
   (every iPhone). jsQR 1.4.0, Apache-2.0. */
importScripts('vendor/jsqr-1.4.0.js');
let n = 0;
onmessage = (e) => {
  const { w, h, buf } = e.data;
  /* Every third frame also tries light-on-dark codes (phones in dark mode). */
  const r = self.jsQR(new Uint8ClampedArray(buf), w, h, { inversionAttempts: ++n % 3 ? 'dontInvert' : 'attemptBoth' });
  postMessage(r && r.data ? r.data : '');
};
