import { Art } from "./art";

export function ProjectArt({ index }: { index: number }) {
  if (index === 0 || index === 1) return <Art i={index === 0 ? 1 : 0} />;
  if (index === 4) return null;
  return <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" stroke="#64748b">
    {index === 2 && <>
      <rect x="58" y="55" width="284" height="190" rx="2" />
      <path stroke="#38e8ff" d={Array.from({ length: 64 }, (_, n) => {
        const a = 8 + Math.abs(Math.sin(n * 1.7)) * 24;
        return `M${76 + n * 3.9} ${115 - a}v${a * 2}`;
      }).join(" ")} />
      {[0,1,2].map(n => <path key={n} d={`M78 ${169 + n * 22}h${220 - n * 35}`} />)}
    </>}
    {index === 3 && <g stroke="#94a3b8">
      <path d="M200 42 126 144 200 170 274 144 200 42Zm0 0v128M126 144l74-24 74 24M151 111l49 18 49-18M169 86l31 13 31-13" />
      <path stroke="#38e8ff" d="m200 30 4 9 10 1-8 6 2 10-8-6-8 6 2-10-8-6 10-1Z" />
      <path d="m100 192 30-12 30 12-30 13-30-13v32l30 13 30-13v-32m-30 13v32m111-45 25-10 25 10-25 12-25-12v28l25 12 25-12v-28m-25 12v28" />
    </g>}
  </svg>;
}
