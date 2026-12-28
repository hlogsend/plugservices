/* PlugServices Door — sound and vibration. Browsers keep sound locked until
   the first tap; unlock() is called on every tap until it works. */
let ctx = null;
export function unlock() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
  } catch { /* no audio on this device */ }
}
export const soundReady = () => !!ctx && ctx.state === 'running';

function tone(freq, at, len, type, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.start(t); o.stop(t + len + 0.03);
}
const SOUND = {
  ok: () => { tone(988, 0, 0.13, 'sine', 0.5); tone(1480, 0.1, 0.3, 'sine', 0.5); },
  warn: () => { tone(494, 0, 0.18, 'triangle', 0.6); tone(494, 0.24, 0.18, 'triangle', 0.6); },
  bad: () => { tone(130, 0, 0.5, 'sawtooth', 0.5); tone(138, 0, 0.5, 'square', 0.25); },
};
const BUZZ = { ok: [60, 50, 60], warn: [220], bad: [350, 90, 350] };
export function play(kind, sound = true) {
  try { if (navigator.vibrate) navigator.vibrate(BUZZ[kind]); } catch { /* iPhone has no vibration API */ }
  if (sound && soundReady()) { try { SOUND[kind](); } catch { /* ignore */ } }
}
