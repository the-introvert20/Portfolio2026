let el: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let an: AnalyserNode | null = null;
let fadeFrame = 0;
let generation = 0;
let wanted = false;
const data = new Uint8Array(32);
const volume = 0.2;

function fadeTo(target: number, pauseAfter = false) {
  if (!el) return;
  cancelAnimationFrame(fadeFrame);
  const audio = el;
  const start = audio.volume;
  const born = performance.now();
  const tick = (now: number) => {
    const progress = Math.min(1, (now - born) / 400);
    audio.volume = Math.max(0, Math.min(volume, start + (target - start) * progress));
    if (progress < 1) fadeFrame = requestAnimationFrame(tick);
    else {
      fadeFrame = 0;
      if (pauseAfter && !wanted) audio.pause();
    }
  };
  fadeFrame = requestAnimationFrame(tick);
}

export function playIntro() {
  wanted = true;
  const current = ++generation;
  if (!el) {
    el = new Audio();
    el.preload = "none";
    el.src = "/audio/leberch-calm-calm-music-580525.mp3";
    el.loop = true;
    el.volume = 0;
    try {
      ctx = new AudioContext();
      an = ctx.createAnalyser();
      an.fftSize = 64;
      ctx.createMediaElementSource(el).connect(an).connect(ctx.destination);
    } catch { /* Playback can continue without the visual analyser. */ }
  }
  cancelAnimationFrame(fadeFrame);
  if (ctx?.state === "suspended") void ctx.resume().catch(() => {});
  const audio = el;
  void audio.play().then(() => {
    if (current === generation && wanted) fadeTo(volume);
    else if (!wanted) fadeTo(0, true);
  }).catch(() => {});
}

export function setIntroMuted(muted: boolean) {
  if (!muted) return;
  wanted = false;
  generation++;
  fadeTo(0, true);
}

export function disposeAmbientAudio() {
  wanted = false;
  generation++;
  cancelAnimationFrame(fadeFrame);
  fadeFrame = 0;
  if (el) { el.pause(); el.removeAttribute("src"); el.load(); }
  if (ctx) void ctx.close().catch(() => {});
  el = null; ctx = null; an = null;
}

export function energy() {
  if (!an || !el || el.paused || !wanted) return 0;
  an.getByteFrequencyData(data);
  return data.reduce((a, b) => a + b, 0) / (data.length * 255);
}
