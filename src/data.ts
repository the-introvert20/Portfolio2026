export const chapters = [["top","Start"],["about","About"],["work","Work"],["toolkit","Toolkit"],["experience","Experience"],["contact","Contact"]];
export type Project = { name: string; meta: string; text: string; flow: string[] };
export const projects: Project[] = [
 { name: "HydroSathi", meta: "Smart India Hackathon, Sep 2025", text: "Multilingual RAG chatbot powered by official INGRES groundwater datasets from the Ministry of Jal Shakti.", flow: ["INGRES data","Retrieval","Multilingual answer"] },
 { name: "offset-io", meta: "Oct 2026, deployed on Vercel", text: "Personal carbon footprint tracker with a pixel-art Earth graphic.", flow: ["Your activity","Footprint tracker","Vercel"] },
 { name: "TravelBuddy", meta: "IBM SkillsBuild / Edunet Foundation", text: "Developed and submitted under the virtual internship.", flow: ["Build","Submission","Internship program"] },
 { name: "Movie Ticket Request App", meta: "Pega App Studio, Aug 2026", text: "Workflow application built during the Pega National Internship Program.", flow: ["Ticket request","Pega workflow","Outcome"] },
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
export const links = { github: "", linkedin: "", resume: "" };
