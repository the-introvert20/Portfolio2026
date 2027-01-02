import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tw from "@tailwindcss/vite";
function localChatApi(mode: string): Plugin {
  return {
    name: "local-chat-api",
    configureServer(server) {
      const env = loadEnv(mode, server.config.root, "");
      for (const key of ["GROQ_API_KEY", "GROQ_MODEL"]) {
        if (!process.env[key] && env[key]) process.env[key] = env[key];
      }
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split("?")[0] !== "/api/chat") return next();
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(Buffer.from(chunk));
          const body = Buffer.concat(chunks);
          const request = new Request(`http://localhost${req.url}`, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            ...(!["GET", "HEAD"].includes(req.method || "GET") && body.length ? { body } : {}),
          });
          const { default: handler } = await server.ssrLoadModule("/api/chat.ts");
          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((value, name) => res.setHeader(name, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "The local chat API could not process the request." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({ plugins: [react(), tw(), localChatApi(mode)] }));
