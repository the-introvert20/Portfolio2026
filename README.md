# Portfolio

## Local development

Run `npm install` and `npm run dev` for the Vite frontend.

The Vite development server also serves `/api/chat` locally using the same handler as Vercel. Set `GROQ_API_KEY` in a local `.env.local` file and restart Vite after changing it.

To test the chat API locally, run `npx vercel dev` from this directory. Plain Vite does not execute the files in `api/`. Configure `GROQ_API_KEY` in your local Vercel environment and optionally set `GROQ_MODEL` (defaults to `openai/gpt-oss-120b`).

The client uses `/api/chat` by default. To point it at a different API URL, set `VITE_CHAT_API_URL` in the frontend environment and restart the dev server.

Visit `/api/chat?health=1` on the Vercel dev server or deployed site to check whether a key is configured and which model is selected.
