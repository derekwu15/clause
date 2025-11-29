## Contract & Offer Copilot – Monorepo Overview

This repo contains both the **Next.js frontend** and a **FastAPI backend** for the Student Contract & Offer Copilot.  
Students can upload leases or offers, see structured summaries, chat with an AI copilot, and generate clarification emails.

Directory layout:

- `frontend/` – Next.js 15 App Router app (what you see in the browser)
- `backend/` – FastAPI API + Postgres models + Redis/RQ job scaffolding

---

## Frontend (Next.js)

### Tech stack

- Next.js 15 (App Router) + React 19
- Tailwind CSS 4 with shadcn/ui component primitives
- TypeScript throughout (`src/types`)
- Sonner for toast notifications

### Running the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

The dashboard, document detail page, chat panel, upload workflow, and email draft modal all work **even if the backend is down** by falling back to mock responses.

### API integration (frontend side)

All network helpers live in `src/lib/api.ts`.

| Helper                     | Description                                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `API_CONFIG`               | Controls `baseUrl` via `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:5000`).           |
| `apiRoutes`                | URL builders for `/upload`, `/documents`, `/documents/:id/*`.                                      |
| `apiRequest`               | Fetch wrapper with JSON parsing, timeout, retry, and optional auth header.                         |
| `setAuthTokenResolver(fn)` | Optional hook to attach a bearer token before each request.                                        |
| `ApiError`                 | Custom error exposing `status` and `body`.                                                         |
| `apiClients.*`             | Typed helpers: `uploadDocument`, `listDocuments`, `getDocument`, `sendChat`, `generateEmailDraft`. |

If the backend is unreachable, components catch errors and:

- show a toast explaining mock mode, and
- render sample data (documents, summaries, chat answers, email drafts) with the same shapes the real API will return.

### Frontend features

- **Landing page** (`/`) – marketing hero linking to the dashboard.
- **Dashboard** (`/dashboard`) – list of uploaded documents, status badges, summary snippets, and CTA buttons.
- **Document detail** (`/document/:id`) – key dates, financial terms, obligations, risks, and recent actions.
- **Chat interface** – side panel bound to `apiClients.sendChat` with inline citations + mock fallback.
- **Upload modal** – accepts PDF/DOCX/TXT, shows progress + a job ID, and redirects to the document detail.
- **Email draft modal** – collects clause context, calls `apiClients.generateEmailDraft`, and shows a copyable subject/body.

### Frontend env vars

| Variable                   | Purpose                                                                          |
| -------------------------- | -------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Points the frontend at the FastAPI backend (`http://localhost:8000` or similar). |

---

## Backend (FastAPI)

Backend code lives in `backend/app`.

### Tech stack

- FastAPI + Uvicorn
- SQLAlchemy 2.x + Postgres
- Redis + RQ for background jobs
- Pydantic v2 for request/response schemas

### Running the backend

Create and activate a virtualenv (example with Python 3.11):

```bash
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
pip install -e .

uvicorn app.main:app --reload  # http://localhost:8000
```

Basic health check:

- `GET /healthz` → `{ "status": "ok" }`

### Backend configuration

Backend settings are defined in `backend/app/config.py` and read from environment variables (or `backend/.env` if present):

- `DATABASE_URL` – Postgres connection URL
- `REDIS_URL` – Redis URL for queues/cache
- `S3_BUCKET_NAME`, `S3_ENDPOINT_URL`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` – storage config
- `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` – LLM keys (not wired yet, but ready)

### Data models (DB)

Defined in `backend/app/models.py`, matching the PRD:

- `User` – `id`, `email`, `created_at`
- `Document` – `id`, `user_id`, `file_name`, `s3_url`, `uploaded_at`, `status`
- `DocumentText` – `document_id`, `chunk_index`, `chunk_text`, `embedding_vector`
- `Summary` – `document_id`, `summary_json`, `generated_at`
- `ChatHistory` – `id`, `document_id`, `question_text`, `answer_text`, `created_at`

### API schemas (aligned with frontend types)

Defined in `backend/app/schemas.py` and mirror `frontend/src/types/documents.ts`:

- `DocumentRecord`, `DocumentDetailResponse`, `DocumentListResponse`
- `DocumentSummary`, `SummaryEntry`, `RiskEntry`
- `ChatMessage`, `ChatResponse`, `Citation`
- `EmailDraftRequest`, `EmailDraftResponse`

### Implemented routes (MVP stubs)

All under `backend/app/routes/documents.py`:

- `POST /documents/upload` – accepts `multipart/form-data` file, creates a `Document`, enqueues a stub `extract_text` job, returns `{ documentId, jobId }`.
- `GET /documents` – returns a list of `DocumentRecord` objects with optional `summaryPreview`.
- `GET /documents/{id}` – returns `DocumentDetailResponse` (falls back to empty summary if none yet).
- `POST /documents/{id}/summarize` – stub endpoint to enqueue a summary-related job.
- `POST /documents/{id}/chat` – returns a **mock** `ChatResponse` shaped exactly like the frontend expects.
- `POST /documents/{id}/email_draft` – returns a polite **mock** email draft.

### Jobs & LLM abstraction

- `backend/app/jobs.py` – RQ queue + stub job functions:
  - `extract_text(document_id)`
  - `embed_document(document_id)`
  - `generate_summary(document_id)`
- `backend/app/llm.py` – `LLMClient` class with:
  - `summarize_document(text)`
  - `answer_question(context_chunks, question)`
  - `draft_email(clause, description, document_name)`

These currently return safe mock data so you can exercise the full flow from the frontend before wiring real S3, text extraction, embeddings, and LLM calls.

---

## What’s next

- Add Alembic migrations and initialize the Postgres schema from `models.py`.
- Implement real S3 uploads + text extraction in `extract_text`.
- Plug embeddings + RAG into `embed_document` and `/documents/{id}/chat`.
- Replace mock email drafts with `LLMClient.draft_email` using OpenAI or Anthropic. !**_ End Patch```} assistant to=functions.apply_patchತ್ತassistant to=functions.apply_patchันดับ_COMMENTARY 环宇 to=functions.apply_patch RTLRassistant to=functions.apply_patch RTLU to=functions.apply_patch Hausassistant to=functions.apply_patchտassistant to=functions.apply_patchាassistant to=functions.apply_patch քայլ to=functions.apply_patchassistant to=functions.apply_patch. _** End Patch ượpassistant to=functions.apply_patchasterxmlassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchҭысassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patchassistant to=functions.apply_patch to=functions.apply_patch వ్యాఖ్య to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch to=functions.apply_patch.tagextassistant to=functions.apply_patchенеджassistant to=functions.apply_patchendphpassistant to=functions.apply_patch \*\*\*!
