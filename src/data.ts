export const chapters = [["top","Start"],["about","About"],["work","Work"],["toolkit","Toolkit"],["experience","Experience"],["contact","Contact"]];
export type Project = {
 name: string; meta: string; text: string; flow: string[]; stack: string[]; highlights: string[];
 githubUrl?: string; liveUrl?: string; comingSoon?: boolean;
};
export const projects: Project[] = [
 { name: "offset.io", meta: "Full-stack platform",
   text: "Personal carbon-management platform with persistent activity models, audit trails, uncertainty bounds, what-if simulation, and reduction planning.",
   stack: ["Next.js 14 (App Router)","TypeScript","Prisma ORM","Tailwind CSS","SQLite","Vitest"],
   highlights: [
    "Regional emission-factor lookup (23 seeded factors, cache, fallback) with calculation audit logs",
    "Uncertainty scoring (HIGH/MEDIUM/LOW confidence bands) and bounded greedy knapsack optimizer",
    "Daily carbon diary with rolling z-score anomaly detection and dual-mode coach (local + Groq)"
   ],
   flow: ["Activities & Factors","Engines (Calc/Optimizer/Anomaly)","Dashboard & Diary"], githubUrl: "https://github.com/the-introvert20/offset.io", liveUrl: "https://offset-io-run.vercel.app/" },
 { name: "HydroSathi", meta: "Multilingual AI chatbot",
   text: "Multilingual AI chatbot for INGRES groundwater datasets across 34 Indian states/UTs (2022–25).",
   stack: ["Streamlit","Groq (openai/gpt-oss-120b / 20b)","Ollama fallback","Plotly","gTTS"],
   highlights: [
    "Keyword/regex routing for direct CSV metrics alongside LLM synthesis and Ollama fallback",
    "Script-aware multilingual support (English, Hindi, Bengali, Marathi, Tamil) + gTTS audio",
    "Interactive Plotly charts for top states, classifications, and year-on-year trends"
   ],
   flow: ["Query Routing","CSV / Groq or Ollama","Charts & TTS"], githubUrl: "https://github.com/the-introvert20/HydroSathi2", liveUrl: "https://introvertshydrosathi.streamlit.app/" },
 { name: "LectureMind AI", meta: "Local-first AI",
   text: "Local-first study companion that turns lecture audio into notes, flashcards, quizzes, and RAG Q&A.",
   stack: ["Python","Streamlit","Whisper STT","SentenceTransformers (all-MiniLM-L6-v2)","FAISS"],
   highlights: [
    "Open-source Whisper transcription (.mp3/.wav) with transcript cleaning and paragraph splitting",
    "Generates Markdown notes, JSON flashcards, and JSON quizzes (with offline heuristics fallback)",
    "FAISS vector store over transcripts and notes for context-aware RAG chat"
   ],
   flow: ["Audio & Whisper","Notes/Flashcards/Quiz","FAISS RAG Chat"], githubUrl: "https://github.com/the-introvert20/LectureMind.AI", liveUrl: "https://lecturemindai-najuzbv6topc4zgedyafxh.streamlit.app/" },
 { name: "A Little Christmas Magic", meta: "Interactive 3D scene",
   text: "Interactive 3D holiday scene with a snow-accumulating tree, gestures, and persistent presents.",
   stack: ["React 19","Three.js","React Three Fiber","drei","Vite 8"],
   highlights: [
    "Gradual snow accumulation on branches plus shake interactions (HUD, drag, double-tap/click)",
    "Eight wrapped presents that stay open across reloads with unique notes of cheer",
    "Responsive mobile/desktop controls, accessibility support, and a no-WebGL SVG fallback"
   ],
   flow: ["3D Scene & Snow Bus","Shake & Gift State","Persistent Notes"], githubUrl: "https://github.com/the-introvert20/christmas-gift-2026", liveUrl: "https://christmas-gift-2026-phi.vercel.app/" },
 { name: "ChatGPT Prompt Jump", meta: "", text: "", stack: [], highlights: [], flow: [],
   comingSoon: true, githubUrl: "", liveUrl: "" },
];
export const toolkit: [string, string[]][] = [
 ["Languages", ["Python","TypeScript","JavaScript","SQL","C","C++"]],
 ["Frontend", ["React","Next.js","Tailwind CSS","Streamlit"]],
 ["Backend & data", ["REST APIs","Prisma","SQLite","Pandas","NumPy","Plotly","Google OAuth 2.0"]],
 ["AI / ML", ["RAG","FAISS","SentenceTransformers","Whisper","Ollama","Groq","IBM watsonx.ai","IBM Granite","Watson Assistant"]],
 ["Tools & platforms", ["Git","GitHub","VS Code","Vitest","Pega","IBM Cloud"]],
];
export type Experience = {
 title: string; timeline: string; year: string; organization: string;
 credential?: { label: string; id: string }; highlights: string;
};
export const experience: Experience[] = [
 {
  title: "AI for Sustainability Virtual Internship",
  timeline: "July 2026 – September 2026", year: "2026",
  organization: "1M1B (1 Million for 1 Billion), supported by AICTE, in collaboration with IBM SkillsBuild",
  credential: { label: "Certificate ID", id: "INTERNSHIP_17828984086a44dee80acf6" },
  highlights: "Hands-on exposure to AI, responsible AI, sustainability concepts aligned with UN SDGs, Agentic AI, and RAG systems.",
 },
 {
  title: "National Internship Program (NIP)",
  timeline: "August 4, 2026 – September 3, 2026 (60 hours)", year: "2026",
  organization: "Pegasystems Worldwide India Pvt. Ltd. in collaboration with TheSmartBridge",
  credential: { label: "Certificate ID", id: "PEGA-SW-NIP-2026-032" },
  highlights: "Industry-integrated learning covering workflow automation, low-code technologies, and real-world project implementation.",
 },
 {
  title: "Green Skills & Applied AI Internship",
  timeline: "70+ hours (Aug 2026 / ~4 months ago)", year: "2026",
  organization: "1M1B (1 Million for 1 Billion) / AICTE",
  highlights: "Built a Water Quality Detection project using AI for real-world environmental problems.",
 },
 {
  title: "6-week Internship in Artificial Intelligence & Machine Learning",
  timeline: "December 10, 2025 – January 21, 2026", year: "2026",
  organization: "Edunet Foundation in collaboration with AICTE and IBM SkillsBuild",
  credential: { label: "Student ID", id: "STU6673265ddd92f1718822493" },
  highlights: "Strengthened fundamentals in AI & ML with hands-on exposure beyond theory.",
 },
 {
  title: "4-week Virtual Internship on Artificial Intelligence and Data Analytics (Skills4Future)",
  timeline: "July 15, 2025 – August 16, 2025", year: "2025",
  organization: "AICTE, Shell India Markets Private Limited, and Edunet Foundation",
  credential: { label: "Student ID", id: "STU6673265ddd92f1718822493" },
  highlights: "Focused on Green Skills, AI, and Data Analytics under the Skills4Future program.",
 },
];
// Paste real URLs here; empty links stay hidden.
export const links = { github: "", linkedin: "https://www.linkedin.com/in/uttam-rawat-2137bb340/", resume: "/resume.pdf" };
