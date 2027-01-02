type ChatMessage = { role: "user" | "assistant"; content: string };
declare const process: { env: Record<string, string | undefined> };
const systemPrompt = `You are the portfolio assistant for Uttam Rawat. Answer concisely using only the facts below. If a question is outside this information, say you don't have that information. Do not invent achievements, links, dates, or personal details.

Education: B.Tech Computer Science and Engineering at THDC Institute of Hydropower Engineering and Technology (THDC-IHET), Tehri, Uttarakhand, graduating 2027. CGPA 6.77/10. Schooling at Jawahar Navodaya Vidyalaya, Dehradun.
Internships: 1M1B, AICTE and IBM SkillsBuild AI for Sustainability Virtual Internship; 1M1B/AICTE Green Skills & Applied AI Internship, including a Water Quality Detection project. Pegasystems National Internship Program with TheSmartBridge, covering low-code workflow automation. Edunet Foundation with AICTE and IBM SkillsBuild, six-week AI and ML internship. AICTE, Shell India Markets and Edunet Skills4Future, four-week AI and Data Analytics internship.
Projects: offset.io is a personal carbon-management platform with activity models, audit trails, uncertainty scoring, simulation and reduction planning. HydroSathi is a multilingual INGRES groundwater chatbot using Streamlit, Groq/Ollama, Plotly and gTTS. LectureMind AI is a local-first lecture transcription, notes, flashcards, quizzes and FAISS RAG study companion using Whisper. A Little Christmas Magic is an interactive 3D holiday scene with snow, gestures and persistent presents. ChatGPT Prompt Jump is a work-in-progress browser extension.
Contact: uttamrawat2102004@gmail.com. GitHub https://github.com/the-introvert20 and LinkedIn https://www.linkedin.com/in/uttam-rawat-2137bb340/.`;

export default async function handler(req: any, res: any): Promise<void> {
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  if (req.method === "OPTIONS") { res.status(204).end(); return; }
  if (req.method === "GET") {
    res.status(200).json({ ok: true, hasKey: Boolean(process.env.GROQ_API_KEY), model }); return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" }); return;
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) { res.status(500).json({ error: "GROQ_API_KEY is missing on server" }); return; }
  let body: any = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { res.status(400).json({ error: "Invalid request." }); return; }
  }
  const input = body?.messages;
  if (!Array.isArray(input) || input.length === 0 || input.length > 20) {
    res.status(400).json({ error: "Please send a message." }); return;
  }
  const messages: ChatMessage[] = [];
  for (const item of input) {
    if (!item || (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" || !item.content.trim() || item.content.length > 3000) {
      res.status(400).json({ error: "Invalid message." }); return;
    }
    messages.push({ role: item.role, content: item.content });
  }
  if (messages[messages.length - 1].role !== "user") {
    res.status(400).json({ error: "Please send a message." }); return;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        max_completion_tokens: 500,
      }),
      signal: controller.signal,
    });
    if (response.status === 429) { res.status(429).json({ error: "The assistant is busy. Please try again shortly." }); return; }
    if (response.status === 401 || response.status === 403) {
      res.status(401).json({ error: "Groq rejected the configured API key. Please check the deployment configuration." }); return;
    }
    if (!response.ok) { res.status(502).json({ error: "The assistant is temporarily unavailable." }); return; }
    const data = await response.json() as { choices?: { message?: { content?: string } }[] };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) { res.status(502).json({ error: "The assistant returned an empty response." }); return; }
    res.status(200).json({ reply });
  } catch {
    res.status(controller.signal.aborted ? 504 : 502).json({
      error: controller.signal.aborted ? "Groq request timed out. Please try again." : "The assistant is temporarily unavailable.",
    });
  } finally {
    clearTimeout(timeout);
  }
}
