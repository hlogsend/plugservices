/* PlugServices Door — camera, torch and QR reading. */
export class Scanner {
  constructor(video, onCode) {
    this.video = video; this.onCode = onCode; this.facing = 'environment';
    this.stream = null; this.run = 0; this.detector = undefined; this.worker = null;
  }
  get track() { return this.stream && this.stream.getVideoTracks()[0]; }

  async start() {
    const run = ++this.run;
    this.release();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('unsupported');
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: this.facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    if (run !== this.run) { stream.getTracks().forEach((t) => t.stop()); return; }
    this.stream = stream;
    this.video.srcObject = stream;
    this.video.classList.toggle('mirror', this.facing === 'user');
    await this.video.play().catch(() => {});
    try { await this.track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch { /* not every camera */ }
    await this.pickReader();
    if (run === this.run) this.loop(run);
  }
  stop() { this.run++; this.release(); }
  release() {
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    this.stream = null; this.video.srcObject = null;
  }
  async flip() { this.facing = this.facing === 'environment' ? 'user' : 'environment'; await this.start(); }

  hasTorch() {
    try { return !!(this.track && this.track.getCapabilities && this.track.getCapabilities().torch); } catch { return false; }
  }
  async torch(on) {
    if (!this.hasTorch()) return false;
    try { await this.track.applyConstraints({ advanced: [{ torch: on }] }); return true; } catch { return false; }
  }

  async pickReader() {
    if (this.detector !== undefined) return;
    this.detector = null;
    try {
      if ('BarcodeDetector' in window && (await window.BarcodeDetector.getSupportedFormats()).includes('qr_code')) {
        this.detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      }
    } catch { this.detector = null; }
  }
  loop(run) {
    let fails = 0;
    const tick = async () => {
      if (run !== this.run) return;
      let code = '';
      try {
        if (this.video.readyState >= 2) code = await this.read();
        fails = 0;
      } catch { if (++fails > 3) { this.detector = null; fails = 0; } } /* fall back to jsQR */
      if (run !== this.run) return;
      if (code) this.onCode(code);
      setTimeout(tick, 70);
    };
    tick();
  }
  async read() {
    if (this.detector) {
      const found = await this.detector.detect(this.video);
      return found.length ? found[0].rawValue : '';
    }
    const v = this.video, side = Math.min(v.videoWidth, v.videoHeight), px = Math.min(560, side);
    if (!side) return '';
    if (!this.canvas) this.canvas = document.createElement('canvas');
    const c = this.canvas; if (c.width !== px) { c.width = c.height = px; }
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, px, px);
    const buf = g.getImageData(0, 0, px, px).data.buffer;
    if (!this.worker) this.worker = new Worker('decode-worker.js');
    return new Promise((res, rej) => {
      const timer = setTimeout(() => rej(new Error('slow')), 4000);
      this.worker.onmessage = (e) => { clearTimeout(timer); res(e.data); };
      this.worker.onerror = () => { clearTimeout(timer); rej(new Error('worker')); };
      this.worker.postMessage({ w: px, h: px, buf }, [buf]);
    });
  }
}
