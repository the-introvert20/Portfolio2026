export function ProjectArt({ index }: { index: number }) {
  if (index === 0) return <img src="/project-previews/offset-io.png" alt="offset.io reduction planning dashboard" className="h-full w-full object-contain" />;
  if (index === 1) return <img src="/project-previews/hydrosathi.png" alt="HydroSathi logo" className="h-full w-full object-contain" />;
  if (index === 2) return <img src="/project-previews/lecturemind-ai.png" alt="LectureMind AI learning companion interface" className="h-full w-full object-contain" />;
  if (index === 3) return <img src="/project-previews/christmas-magic.png" alt="A Little Christmas Magic interactive holiday scene" className="h-full w-full object-contain" />;
  if (index === 4) return <img src="/project-previews/chatgpt-prompt-jump.png" alt="ChatGPT Prompt Jump project graphic" className="h-full w-full object-contain" />;
  return null;
}
