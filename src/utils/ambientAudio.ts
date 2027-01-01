let el: HTMLAudioElement | null = null, ctx: AudioContext | null = null, an: AnalyserNode | null = null;
const data = new Uint8Array(32);
export function playIntro() {
  if (el) return;
  el = new Audio("/audio/intro.mp3");
  el.loop = false;
  ctx = new AudioContext();
  an = ctx.createAnalyser(); an.fftSize = 64;
  ctx.createMediaElementSource(el).connect(an).connect(ctx.destination);
  el.ontimeupdate = () => { if (el && el.duration) el.volume = Math.min(1, Math.max(0, (el.duration - el.currentTime) / 3)); };
  void ctx.resume();
  el.play().catch(() => {});
}
export const setIntroMuted = (m: boolean) => { if (el) el.muted = m; };
export function energy() {
  if (!an || !el || el.paused || el.muted) return 0;
  an.getByteFrequencyData(data);
  return data.reduce((a, b) => a + b, 0) / (data.length * 255);
}
