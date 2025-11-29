# **Product Requirements Document (PRD)**

## **Project:** Student Contract & Offer Copilot

## **Version:** MVP v1.0

## **Owner:** Derek

---

# **1. Overview**

Students frequently sign leases, internship offers, job offers, course syllabi, and other formal documents without fully understanding key obligations, dates, risks, or required actions. This copilot enables students to upload documents and instantly receive structured summaries, reminders, action items, and guided clarifications.

The MVP focuses on **lease documents and offer letters**, but the architecture should support future expansion to other document types.

---

# **2. Goals**

### **Primary Goals (MVP)**

- Extract text from uploaded documents.
- Generate structured summaries:
    - Important dates
    - Obligations
    - Fees, penalties, salary components
    - Risks or unusual clauses
- Allow users to ask follow-up questions in a chat interface.
- Provide at least one workflow (ex: “Generate a clarifying email about clause X”).
- Store uploaded documents and extracted metadata for later access.

### **Secondary Goals (stretch)**

- Build small library of “playbooks”: rent increase disputes, offer negotiation, early lease termination, etc.
- Timeline visualization for lease obligations or offer milestones.
- Multi-document comparison (compare two offers).

### **Non-goals (MVP)**

- Real-time collaborative editing
- Legal advice or certification
- Full stateful workflow orchestration (advanced version only)

---

# **3. Users & Use Cases**

### **User: College Students / Early Career**

- Uploading lease agreements before signing
- Uploading job or internship offers
- Understanding salary breakdowns, fees, or deadlines
- Drafting follow-up questions to HR or landlords
- Storing all important information in one dashboard

---

# **4. MVP Feature Specifications**

## **4.1 Document Upload**

- Accept formats: PDF, DOCX, TXT
- Upload via simple UI form
- Store raw file on AWS S3
- Create a record in Postgres:
    - document_id
    - user_id
    - file_name
    - s3_url
    - uploaded_at

### **Processing Flow**

1. User uploads → enqueue background job
2. Worker extracts text (PDFminer / PyPDF)
3. Embed chunks using OpenAI embeddings
4. Store embeddings in Postgres (or SQLite for local dev)
5. Cache extraction output in Redis

---

## **4.2 Document Summary Generator**

- Use LLM to generate:
    - “Key Dates & Deadlines”
    - “Financial Terms & Fees”
    - “Obligations You Must Follow”
    - “Risks & Unusual Clauses”
- Output stored in Postgres as `summary_json`.
- Summary generation should run in the background job queue.

---

## **4.3 Chat Q&A (RAG)**

User can ask questions like:

- “When is my move-out date?”
- “Is there a penalty for early termination?”
- “What is the equity vesting schedule?”

### Flow:

- Retrieve top-k embedded chunks.
- Pass to LLM with question.
- Return concise answer with citations to the document.
- Cache recent queries in Redis.

---

## **4.4 Actionable Email Drafts**

One workflow for MVP:

**“Generate an email asking for clarification about clause X.”**

Input:

- User selects text from document OR writes short description.
    
    Output:
    
- Polite, concise email with subject and body.
- Optionally stored in user’s history.

---

## **4.5 Dashboard (Simple)**

Minimal list view:

- Uploaded documents
- Summary snippets
- Button to open chat
- Button to regenerate summary

---

# **5. System Architecture (MVP)**

### **Backend** (Python + Flask)

- HTTP API for upload, summary retrieval, chat, workflow actions
- Automatic OpenAPI spec generated (FastAPI optional but Flask is fine with spec tool)

### **Database**

- Postgres
- SQLAlchemy ORM
- Alembic migrations

### **Storage**

- AWS S3 for document files
- Local dev: minio optional, or S3 directly

### **Cache**

- Redis for:
    - caching LLM results
    - storing job states
    - deduping embeddings

### **Queues & Background Jobs**

- Redis-backed worker using RQ or Celery
- Job types:
    - `extract_text(document_id)`
    - `embed_document(document_id)`
    - `generate_summary(document_id)`

### **LLM Layer**

Abstraction class:

```python
class LLMClient:
    def summarize_document(self, text): ...
    def answer_question(self, context, question): ...
    def draft_email(self, clause): ...

```

### **Deployment**

- Docker for containerized dev
- Optional: simple k8s cluster via k3d or kind
- Environment variables for secrets
- Use AWS SDK for uploads

### **Dev Tooling**

- pytest
- pre-commit hooks
- mypy or pyright
- ripgrep for local search
- Makefile for common commands

---

# **6. API Endpoints (MVP)**

### **POST /upload**

- Body: multipart/form-data file
- Response: `{ document_id }`

### **GET /documents/:id**

- Return metadata + summary if ready

### **POST /documents/:id/summarize**

- Trigger summary job
- Response: job_id

### **POST /documents/:id/chat**

- Body: `{ "question": "..." }`
- Response: answer

### **POST /documents/:id/email_draft**

- Body: `{ "clause": "...text..." }`
- Response: drafted email

---

# **7. Data Models (MVP)**

### **User**

`id`, `email`, `created_at`

### **Document**

`id`, `user_id`, `file_name`, `s3_url`, `uploaded_at`, `status`

### **DocumentText**

`document_id`, `full_text`, `chunk_index`, `chunk_text`, `embedding_vector`

### **Summary**

`document_id`, `summary_json`, `generated_at`

### **ChatHistory**

`id`, `document_id`, `question_text`, `answer_text`, `created_at`

---

# **8. Success Metrics (MVP)**

### **Product Metrics**

- Time from upload → summary < 20s
- Q&A accuracy perceived by users (>80 percent helpful)
- Number of follow-up chats per document
- Completion rate of summary generation

### **Engineering Metrics**

- Jobs succeed >95 percent of the time
- Redis hit rate >30 percent for repeat questions
- Latency <500ms for chat retrieval (excluding LLM)

---

# **9. Risks & Assumptions**

### **Risks**

- Long/complex PDFs exceed LLM context limits
- Extraction quality varies by document
- RAG accuracy depends on chunking + embeddings
- Time constraints of 2-week build

### **Assumptions**

- Single-user authentication for MVP or simple JWT
- Documents under 50 pages
- You can use OpenAI or Anthropic pragmatically