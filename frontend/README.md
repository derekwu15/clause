## Contract & Offer Copilot – Frontend MVP

Clause is a Next.js 15 App Router frontend that lets students upload leases and job offers, review AI-generated summaries, chat about specific clauses, and draft clarification emails. The backend (Flask + workers) is still coming together, so the UI ships with API-shaped mocks and graceful fallbacks.

### Tech stack
- Next.js 15 (App Router) + React 19
- Tailwind CSS 4 with shadcn/ui component primitives
- TypeScript throughout (`src/types`)
- Sonner for toast notifications

---

## Running locally

```bash
npm install
npm run dev
```

Head to `http://localhost:3000`. The dashboard, document view, chat panel, upload workflow, and email draft modal all work with mocked responses so you can develop the frontend without the backend.

---

## API integration guide

All network helpers live in `src/lib/api.ts`.

| Helper | Description |
| --- | --- |
| `API_CONFIG` | Controls `baseUrl` via `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:5000`). |
| `apiRoutes` | Centralized URL builders for `/upload`, `/documents`, `/documents/:id/*`. |
| `apiRequest` | Fetch wrapper with automatic JSON parsing, timeout, retry, and optional auth header injection. |
| `setAuthTokenResolver(fn)` | Register a function that returns a bearer token (run before each request). |
| `ApiError` | Custom error exposing `status` and `body` for smarter retries/UI handling. |
| `apiClients.*` | Typed helpers (`uploadDocument`, `listDocuments`, `getDocument`, `sendChat`, `generateEmailDraft`). |

**Fallback behavior**

Every UI surface catches network errors and switches to mock data while showing a toast banner. When the backend is hooked up, the same components will automatically call the real endpoints—no UI rewrites needed.

---

## Frontend features

- **Landing page** (`/`) – marketing hero that links to the dashboard.
- **Dashboard** (`/dashboard`) – document cards with summary snippets, status badges, and CTA buttons for future workflows.
- **Document detail** (`/document/:id`) – key dates, financial terms, obligations, risks, action history, and a chat sidebar.
- **Chat interface** – uses `apiClients.sendChat`; falls back to heuristics with inline citations + response metadata.
- **Upload modal** – accepts PDF/DOCX/TXT, shows progress + job status, and redirects to the new document once queued.
- **Email draft modal** – collects clause context, calls `apiClients.generateEmailDraft`, and shows a copy-friendly subject/body preview.
- **Status toasts** – uploads, summary regenerations, mocks, and clipboard actions provide immediate feedback via Sonner.

---

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Points the frontend to the Flask API (`http://localhost:5000` by default). |

Future additions (auth tokens, feature flags, etc.) should flow through `src/lib/api.ts` so components stay framework-agnostic.

---

## Next steps

- Wire the backend endpoints to match the DTOs in `src/types/documents.ts`.
- Replace mock jobs with real upload / summarize / chat flows.
- Expand action history and notifications once workers emit real job events.
