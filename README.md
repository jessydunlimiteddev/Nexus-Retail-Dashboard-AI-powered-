<!-- <div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div> -->

# Nexus — Retail Dashboard (AI-powered)

A polished, responsive retail admin dashboard built with React + TypeScript + Vite and enhanced with Gemini AI for: conversational store assistant, product description generation, and deep strategic analysis.



## Key features ✅

- Interactive Dashboard with real-time simulated metrics and charts (Recharts)
- Inventory management: add/edit products, bulk actions, CSV export
- Orders view with batch status updates and exports
- Built-in AI assistant (chat) that can fetch/update store data via tool calls
- AI utilities: fast product descriptions (Gemini Flash) and Thinking Mode analysis (Gemini Pro)
- Persistent local demo state (localStorage) and customizable settings
- Dark-first UI, responsive layout, and accessible components

---

## Tech stack & libraries 🔧

- Framework: React (TypeScript) + Vite
- UI: Tailwind-style utility classes, `lucide-react` icons
- Charts: `recharts`
- AI: `@google/genai` (Gemini models) via `services/gemini.ts`
- Markdown rendering: `react-markdown`

---

## Quick start — run locally 🚀

Prerequisites: Node.js (recommended >= 18)

1. Install deps

```
npm install
```

2. (Optional) Add your Gemini API key to enable AI features

Create a `.env.local` file at the project root and add:

```
GEMINI_API_KEY=your_gemini_api_key_here
# or
API_KEY=your_gemini_api_key_here
```

> Note: the app will run without an API key — AI features will show a helpful warning.

3. Start dev server

```
npm run dev
```

4. Build / preview for production

```
npm run build
npm run preview
```

5. Run TypeScript check (lint)

```
npm run lint
```

---

## Environment variables & security ⚠️

- GEMINI_API_KEY or API_KEY — required for chat, description generation and Thinking Mode.
- Do NOT commit API keys. For production, proxy AI calls through a server-side service or serverless function to keep keys private.

---

## Project structure — where to look 🔎

- `src/App.tsx` — app shell and page routing
- `components/Layout.tsx` — main layout / sidebar / header
- `components/Dashboard.tsx` — charts & live metrics
- `components/Inventory.tsx` — product CRUD, bulk edits, CSV export
- `components/Orders.tsx` — orders list + batch status updates
- `components/ChatBot.tsx` — UI for the AI assistant and client-side tool handling
- `components/ThinkingAnalysis.tsx` — Thinking Mode UI (deep analysis)
- `components/SettingsContext.tsx` & `components/StoreContext.tsx` — app state + persistence (localStorage)
- `services/gemini.ts` — Gemini client, function declarations, and helper wrappers
- `types.ts` — TypeScript data models

---

## How it was built — implementation notes (short) 💡

- AI integration: `services/gemini.ts` wraps the `@google/genai` SDK and exposes:
  - `createChatSession()` — chat session configured with tool function declarations (inventory/orders updates).
  - `generateProductDescription()` — uses `gemini-3-flash-preview` for short marketing copy.
  - `performDeepAnalysis()` — uses `gemini-3-pro-preview` with a high thinking budget for complex queries.
- Chat tooling: the assistant may request tool calls (e.g., `get_inventory`, `update_product_stock`) — `ChatBot.tsx` intercepts those, updates local `StoreContext`, and returns tool outputs back to the model.
- State & persistence: `StoreContext` and `SettingsContext` use React Context + localStorage for a zero-backend demo.
- UI & visuals: charts are simulated/updated on a timer in `Dashboard.tsx` to mimic real-time analytics.

---

## Deployment tips 📦

- Static hosting (Vercel / Netlify / GitHub Pages) works out-of-the-box — deploy the built `dist/` folder.
- Add the `GEMINI_API_KEY` to your host's environment variables to enable AI in production.
- For production-grade security, proxy AI calls through a backend (serverless functions or API) and keep the Gemini key server-side.

Example Vercel steps:
1. Push repo to GitHub
2. Import project into Vercel
3. Set `GEMINI_API_KEY` in Project Settings -> Environment Variables
4. Deploy

---

## Common issues & troubleshooting 🔍

- "API Key Missing" in chat — add `GEMINI_API_KEY` (or `API_KEY`) to `.env.local` and restart dev server.
- Build errors — run `npm run lint` to get TypeScript diagnostics.
- AI latency / rate limits — Gemini API responses depend on your API quota and model selected.

---

## Development workflow & commands ✨

- Start dev server: `npm run dev`
- Build for production: `npm run build`
- Preview production build: `npm run preview`
- Type check: `npm run lint`

---

## Contributing & extending 🛠️

- Add server-side API routes to secure your Gemini API key.
- Replace localStorage with a real backend (Postgres / Firebase / Supabase) for persistent data.
- Add unit / integration tests (Jest + React Testing Library).
- Extend `services/gemini.ts` with new function declarations to allow the assistant to perform additional actions.

---

## License & credits

- Project is marked `private` in `package.json` — add a license if you plan to open-source it.
- Icons by `lucide-react`. Charts by `recharts`. Gemini integration via `@google/genai`.

---


