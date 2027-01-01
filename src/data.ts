export const chapters = [["top","Start"],["about","About"],["work","Work"],["toolkit","Toolkit"],["experience","Experience"],["contact","Contact"]];
export type Project = { name: string; meta: string; text: string; flow: string[] };
export const projects: Project[] = [
 { name: "HydroSathi", meta: "Smart India Hackathon, Sep 2025", text: "Multilingual RAG chatbot powered by official INGRES groundwater datasets from the Ministry of Jal Shakti.", flow: ["INGRES data","Retrieval","Multilingual answer"] },
 { name: "offset-io", meta: "Oct 2026, deployed on Vercel", text: "Personal carbon footprint tracker with a pixel-art Earth graphic.", flow: ["Your activity","Footprint tracker","Vercel"] },
 { name: "TravelBuddy", meta: "IBM SkillsBuild / Edunet Foundation", text: "Developed and submitted under the virtual internship.", flow: ["Build","Submission","Internship program"] },
 { name: "Movie Ticket Request App", meta: "Pega App Studio, Aug 2026", text: "Workflow application built during the Pega National Internship Program.", flow: ["Ticket request","Pega workflow","Outcome"] },
];
export const toolkit: [string, string[]][] = [
 ["Languages", ["Python (DSA / LeetCode)","TypeScript","JavaScript","SQL"]],
 ["Frontend and motion", ["React","Vite","Tailwind CSS","Framer Motion","GSAP ScrollTrigger","Lenis"]],
 ["Backend, data and cloud", ["Supabase (Postgres)","Vercel","Google Cloud","Pega App Studio"]],
 ["AI and core CS", ["RAG","Machine Learning","GenAI","DBMS","Distributed Systems","DAA","Computer Networks","Compiler Design"]],
];
export const usedIn: Record<string, number> = { RAG: 0, Vercel: 1, "Pega App Studio": 3 };
export const experience: [string, string, string, string][] = [
 ["Dec 2026","2026","Agnirva AI Internship Program","Shortlisted. SWAYAM Plus under AICTE NEAT 5.0."],
 ["Aug–Sep 2026","2026","Pega National Internship Program","Pegasystems and SmartBridge. 5-week program, capstone and completion certificate."],
 ["Jun 2026","2026","1M1B Green Internship, Batch 5","AI for Sustainability. THDC-IHET campus audit of waste, water, energy and transport."],
 ["Mar 2026","2026","EduLinkUp Internship","AI/ML GenAI Foundations."],
 ["Virtual","7.0","Infosys Springboard Internship 7.0","Batch 5, Artificial Intelligence."],
 ["Virtual","IBM","IBM SkillsBuild / Edunet Foundation","Virtual internship (TravelBuddy)."],
 ["Aug 2025","2025","Google Cloud Arcade Facilitator Program","Cohort 2, GDG on Campus Graphic Era."],
 ["2025–2026","2026","Open source and hackathons","GSSoC 2025 and 2026, ELUSOC 2026, Smart India Hackathon 2025, Odoo x KSV 2026, AWS Student AI Bootcamp, ELUCode on Unstop."],
];
// Paste real URLs here; empty links stay hidden.
export const links = { github: "", linkedin: "", resume: "" };
