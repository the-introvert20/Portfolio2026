type ChatMessage = { role: "user" | "assistant"; content: string };
declare const process: { env: Record<string, string | undefined> };
const systemPrompt = `You are the portfolio assistant for Uttam Rawat. Answer concisely using only the facts below. If a question is outside this information, say you don't have that information. Do not invent achievements, links, dates, or personal details.

Education: B.Tech Computer Science and Engineering at THDC Institute of Hydropower Engineering and Technology (THDC-IHET), Tehri, Uttarakhand, graduating 2027. CGPA 6.77/10. Schooling at Jawahar Navodaya Vidyalaya, Dehradun.
Internships: 1M1B, AICTE and IBM SkillsBuild AI for Sustainability Virtual Internship; 1M1B/AICTE Green Skills & Applied AI Internship, including a Water Quality Detection project. Pegasystems National Internship Program with TheSmartBridge, covering low-code workflow automation. Edunet Foundation with AICTE and IBM SkillsBuild, six-week AI and ML internship. AICTE, Shell India Markets and Edunet Skills4Future, four-week AI and Data Analytics internship.
Projects: offset.io is a personal carbon-management platform with activity models, audit trails, uncertainty scoring, simulation and reduction planning. HydroSathi is a multilingual INGRES groundwater chatbot using Streamlit, Groq/Ollama, Plotly and gTTS. LectureMind AI is a local-first lecture transcription, notes, flashcards, quizzes and FAISS RAG study companion using Whisper. A Little Christmas Magic is an interactive 3D holiday scene with snow, gestures and persistent presents. ChatGPT Prompt Jump is a work-in-progress browser extension.
Contact: uttamrawat2102004@gmail.com. GitHub https://github.com/the-introvert20 and LinkedIn https://www.linkedin.com/in/uttam-rawat-2137bb340/.`;

export default async function handler(req: Request): Promise<Response> {
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { Allow: "POST, OPTIONS" } });
  if (req.method !== "POST") {
    return Response.json({ error: "Use POST to send a message." }, { status: 405, headers: { Allow: "POST, OPTIONS" } });
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) return Response.json({ error: "GROQ_API_KEY is missing on server" }, { status: 500 });
  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const input = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(input) || input.length === 0 || input.length > 20) {
    return Response.json({ error: "Please send a message." }, { status: 400 });
  }
  const messages: ChatMessage[] = [];
  for (const item of input) {
    if (!item || (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" || !item.content.trim() || item.content.length > 3000) {
      return Response.json({ error: "Invalid message." }, { status: 400 });
    }
    messages.push({ role: item.role, content: item.content });
  }
  if (messages[messages.length - 1].role !== "user") return Response.json({ error: "Please send a message." }, { status: 400 });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        max_completion_tokens: 500,
      }),
      signal: controller.signal,
    });
    if (response.status === 429) return Response.json({ error: "The assistant is busy. Please try again shortly." }, { status: 429 });
    if (response.status === 401 || response.status === 403) return Response.json({ error: "Groq rejected the configured API key. Please check the deployment configuration." }, { status: 401 });
    if (!response.ok) return Response.json({ error: "The assistant is temporarily unavailable." }, { status: 502 });
    const data = await response.json() as { choices?: { message?: { content?: string } }[] };
    const message = data.choices?.[0]?.message?.content?.trim();
    if (!message) return Response.json({ error: "The assistant returned an empty response." }, { status: 502 });
    return Response.json({ reply: message }, { status: 200 });
  } catch {
    return Response.json({ error: controller.signal.aborted ? "Groq request timed out. Please try again." : "The assistant is temporarily unavailable." }, { status: controller.signal.aborted ? 504 : 502 });
  } finally {
    clearTimeout(timeout);
  }
}
