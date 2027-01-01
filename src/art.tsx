const ring = (cx: number, cy: number, r: number, k: number) => "M" + Array.from({ length: 72 }, (_, i) => {
  const a = (i / 72) * Math.PI * 2, q = r * (1 + 0.16 * Math.sin(3 * a + k) + 0.09 * Math.sin(5 * a + k * 2));
  return `${(cx + q * Math.cos(a) * 1.3).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`;
}).join("L") + "Z";
export const Contours = () => (
  <svg aria-hidden viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="contours pointer-events-none absolute inset-0 -z-10 h-full w-full" fill="none" stroke="rgba(226,232,240,.11)">
    {Array.from({ length: 9 }, (_, i) => <g key={i}><path d={ring(280, 540, 30 + i * 34, i * 0.18)} /><path d={ring(930, 220, 25 + i * 30, 2 + i * 0.22)} /></g>)}
    <g fill="#94a3b8" stroke="none" fontSize="12" fontFamily="Fira Code"><text x="250" y="545">Dehradun</text><text x="910" y="225">Tehri</text></g>
  </svg>
);
const globe = Array.from({ length: 196 }, (_, i) => [i % 14, Math.floor(i / 14)]).filter(([x, y]) => (x - 6.5) ** 2 + (y - 6.5) ** 2 < 46);
export function Art({ i }: { i: number }) {
  return (
    <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" stroke="#64748b">
      {i === 0 && <>{[0,1,2,3,4,5].map((n) => <path key={n} d={`M0 ${110 + n * 30}C90 ${70 + n * 34} 170 ${170 + n * 22} 260 ${125 + n * 28}S360 ${90 + n * 32} 400 ${120 + n * 30}`} />)}
        {[80,190,300].map((x, n) => <path key={x} stroke="#38e8ff" d={`M${x - 8} 50h16M${x} 50V${170 + n * 30}`} />)}</>}
      {i === 1 && <g stroke="#06070a">{globe.map(([x, y]) => <rect key={`${x}-${y}`} x={88 + x * 16} y={38 + y * 16} width="16" height="16" fill={(x * 7 + y * 5 + ((x * y) % 3)) % 9 < 4 ? "#94a3b8" : "#1e293b"} />)}</g>}
      {i === 2 && <>{[40,75,110].map((r) => <path key={r} d={ring(270, 120, r, r)} />)}<path stroke="#38e8ff" strokeDasharray="6 6" d="M30 260C120 250 90 160 180 170S230 90 330 60" /><path d="M22 260h16M30 252v16M322 60h16M330 52v16" /></>}
      {i === 3 && <g transform="rotate(-8 200 150)"><path stroke="#eef2f7" d="M60 90h280v40a20 20 0 0 0 0 40v40H60v-40a20 20 0 0 0 0-40Z" /><path strokeDasharray="4 6" d="M265 90v120" />{[0,1,2].map((n) => <path key={n} d={`M95 ${125 + n * 25}h${140 - n * 30}`} />)}{[0,1,2,3,4,5,6,7].map((n) => <path key={n} strokeWidth={1 + (n % 3)} d={`M${280 + n * 6} 110v80`} />)}</g>}
    </svg>
  );
}
