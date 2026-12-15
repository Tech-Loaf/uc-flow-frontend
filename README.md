# UC-Flow Frontend

**University of the Cordilleras — Research & Innovation SuperAgent Harness**

UC-Flow is an institutional AI research web platform tailored for **University of the Cordilleras (UC)** faculty, researchers, and students, built by extracting and revamping the open-source [`bytedance/deer-flow`](https://github.com/bytedance/deer-flow) 2.0 frontend architecture.

> **Full Technical Handoff Guide:** See [`docs/UC-Flow-Frontend-Technical-Handoff.docx`](docs/UC-Flow-Frontend-Technical-Handoff.docx) for live screenshots, visual design tokens, forked backend + `vLLM` integration steps, known gaps, new-screen templates, and UI unit testing instructions.

---

## Key Features (Revamped for UC)

- **UC Brand Standards (Light Mode Default + Dark Mode Toggle):** Styled with Tailwind CSS v4 using UC Forest Green (`#0B4A23`), Heritage Gold (`#D4AF37`), Charcoal, and White tokens, featuring the official UC Kalasag seal (`public/branding/uc-official-seal.png`).
- **Landing & Research Showcases (`/`):** Institutional hero, interactive UC-Flow architecture blueprint, and direct showcase cards into pre-seeded academic research workflows.
- **Sandbox & Parallel Sub-Agent Status Bar:** Real-time status header inside active research threads showing isolated container state, elapsed runtime, and an expandable parallel sub-agent activity drawer.
- **Direct Deliverable Preview Tabs:** Right-hand **Research Deliverables** pane with dedicated tabs for **Markdown** (rendered/raw + export), **PDF** (inline viewer + download), **Data Plots** (zoomable SVG/PNG charts), and **Sandbox** (terminal execution logs + scripts).
- **Local Model Integration (`vLLM`):** Dedicated **UC Institutional Local vLLM Backend** setup panel and `On-Premise · UC vLLM` vs. `Cloud API` badges inside Settings → Models.
- **No-Code Sub-Agents Builder (`/workspace/agents` & `/workspace/agents/new`):** Visual agent creator with UC college tags, academic templates, model/tool/skill selection, and `Draft` / `Published` status.
- **Custom Markdown Skills Studio (`/workspace/capabilities?tab=skills`):** Split-pane `SKILL.md` editor with UC starter templates, live YAML frontmatter validation, and rendered/raw Markdown preview.
- **Interactive Frontend-Only Prototype Mode:** Works out of the box with zero backend using `src/core/uc-prototype/` (simulated streaming, parallel sub-agents, generated Markdown/PDF/SVG deliverables, and `localStorage` persistence).

---

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Webpack dev bundler)
- **UI & Styling:** [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/), [next-themes](https://github.com/pacocoursey/next-themes)
- **State & AI Streaming:** [TanStack Query](https://tanstack.com/query), [`@langchain/langgraph-sdk`](https://www.npmjs.com/package/@langchain/langgraph-sdk), [Streamdown](https://github.com/vercel/streamdown)
- **Testing:** [Rstest](https://rstest.rs/) (`Node` + `happy-dom`), [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), [Playwright](https://playwright.dev/)

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js** `>= 22`
- **pnpm** `>= 10.26.2`

### Install & Run
```bash
git clone https://github.com/Tech-Loaf/uc-flow-frontend.git
cd uc-flow-frontend

pnpm install
pnpm dev
```

Open **`http://localhost:3000`** in your browser *(use `localhost`, not `127.0.0.1`, unless `DEER_FLOW_DEV_ALLOWED_ORIGINS` is configured)*.

### Key Routes to Explore
| Route | Description |
| :--- | :--- |
| `/` | UC-Flow Landing Page (Light default + Dark toggle) |
| `/workspace/chats/uc-thread-cordillera-agri` | Pre-seeded Benguet Highland Agriculture research thread with Sandbox Status Bar & Deliverable Preview tabs |
| `/workspace/chats/new` | New research session (supports live simulated streaming in Prototype Mode) |
| `/workspace/agents` | UC Sub-Agents Library (`Published` / `Draft` + `vLLM` badges) |
| `/workspace/agents/new` | No-Code Sub-Agent Visual Builder |
| `/workspace/capabilities?tab=skills` | Custom Markdown Skills Studio (`SKILL.md`) |
| `/workspace/chats/new?settings=models` | Local `vLLM` & Cloud Model Settings |

---

## Connecting to the Forked `bytedance/deer-flow` Backend

When connecting to the forked DeerFlow 2.0 backend (FastAPI Gateway + LangGraph + `vLLM`):

### Local Split-Origin Development
Create `.env.local` in the repo root (setting `NEXT_PUBLIC_BACKEND_BASE_URL` automatically disables Prototype Mode):

```bash
NEXT_PUBLIC_BACKEND_BASE_URL="http://localhost:8001"
NEXT_PUBLIC_LANGGRAPH_BASE_URL="http://localhost:8001/api"
DEER_FLOW_INTERNAL_GATEWAY_BASE_URL="http://127.0.0.1:8001"
```

On the forked backend, add `GATEWAY_CORS_ORIGINS="http://localhost:3000"`.

### Known Handoff Items (Not Yet Wired for Live Production)
Before deploying to production with the live backend, complete the following items (detailed in Section 6 of [`docs/UC-Flow-Frontend-Technical-Handoff.docx`](docs/UC-Flow-Frontend-Technical-Handoff.docx)):

1. **Docker Build (`Dockerfile` + `.dockerignore`):** `Dockerfile` still uses upstream monorepo paths (`COPY frontend ./frontend`) and lacks a `.dockerignore`, so `docker build .` fails in this standalone repo until updated to copy from `.`.
2. **Same-Origin Nginx Mode (`src/core/uc-prototype/mode.ts`):** Add an explicit `NEXT_PUBLIC_UC_PROTOTYPE_MODE` env toggle in `src/env.js` so leaving `NEXT_PUBLIC_BACKEND_BASE_URL` unset behind Nginx disables Prototype Mode cleanly.
3. **Swap 4 Prototype `localStorage` Components to Live APIs:**
   - `src/components/workspace/settings/uc-vllm-panel.tsx` → wire to `saveManagedModel()` / `testManagedModel()`
   - `src/components/workspace/agents/uc-agent-builder-dialog.tsx` → wire to `createAgent()` / `updateAgent()`
   - `src/components/workspace/capabilities/uc-skill-builder-dialog.tsx` → wire to backend custom `SKILL.md` endpoint or `uploadSkillArchive()`
   - `src/components/workspace/uc-sandbox-status-bar.tsx` & `uc-deliverables-panel.tsx` → wire to live `useThreadSubagentBatches()`, `useArtifactContent()`, and `urlOfArtifact()`
4. **Live QA Against Forked Gateway:** Verify `/setup`, `/login`, CSRF cookies, file uploads, Projects, Scheduled Tasks, and campus `vLLM` endpoints (`vllm serve ... --enable-auto-tool-choice`).

---

## Scripts & Testing

```bash
pnpm typecheck                  # TypeScript check (tsc --noEmit)
pnpm lint                       # ESLint check
pnpm check                      # ESLint + TypeScript (run before committing)
pnpm test                       # Rstest unit & DOM tests
pnpm rstest run --project node  # Fast pure-logic tests (*.test.ts)
pnpm rstest run --project dom   # React component tests (*.dom.test.tsx)
pnpm test:e2e                   # Playwright Chromium E2E tests
pnpm build                      # Production build + search index
./node_modules/.bin/next build --webpack  # Webpack production build
```

### Testing Conventions
- `tests/unit/**/*.test.ts` runs in **Node** (pure logic, store helpers, parsers).
- `tests/unit/**/*.dom.test.tsx` runs in **happy-dom** (React components, hooks, DOM interactions; always call `cleanup()` in `afterEach()`).
- Never hand-edit generated files in `src/components/ui/` or `src/components/ai-elements/`.
- Always use `import { fetch } from "@/core/api/fetcher"` (not raw `window.fetch`) for API calls so session cookies and CSRF tokens attach automatically.

---

## Attribution

Built for the **University of the Cordilleras** ([uc-bcf.edu.ph](https://www.uc-bcf.edu.ph/)) on top of the open-source **DeerFlow 2.0** architecture ([`bytedance/deer-flow`](https://github.com/bytedance/deer-flow)).
