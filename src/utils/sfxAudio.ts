const pools: HTMLAudioElement[][] = [];
let muted = true, last = 0, turn = 0;
export const setSfxMuted = (m: boolean) => { muted = m; };
export function preloadSfx() {
  if (pools.length) return;
  for (const n of [1, 2]) pools.push([0, 1].map(() => Object.assign(new Audio(`/audio/scroll${n}.mp3`), { preload: "auto" })));
}
export function playHandoff() {
  const now = performance.now();
  if (muted || now - last < 380 || !pools.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  last = now;
  const pool = pools[turn % 2];
  const a = pool[Math.floor(turn / 2) % 2];
  turn++;
  a.currentTime = 0;
  a.play().catch(() => {});
}
