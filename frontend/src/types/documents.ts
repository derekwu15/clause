export type DocumentKind = "lease" | "job_offer" | "internship" | "other";

export type DocumentStatus =
  | "uploaded"
  | "queued"
  | "processing"
  | "ready"
  | "error";

export interface SummaryEntry {
  label: string;
  value: string;
  context?: string;
}

export interface RiskEntry {
  level: "low" | "medium" | "high";
  text: string;
  clauseReference?: string;
}

export interface DocumentSummary {
  keyDates: SummaryEntry[];
  financialTerms: SummaryEntry[];
  obligations: string[];
  risks: RiskEntry[];
  lastGeneratedAt?: string;
  sourceDocumentId?: string;
}

export interface DocumentRecord {
  id: string;
  userId?: string;
  name: string;
  fileName: string;
  docType: DocumentKind;
  status: DocumentStatus;
  uploadedAt: string;
  updatedAt?: string;
  s3Url?: string;
  summary?: DocumentSummary;
  summaryPreview?: string;
  lastJobId?: string;
}

export interface UploadResponse {
  documentId: string;
  jobId?: string;
}

export interface DocumentListResponse {
  documents: DocumentRecord[];
  nextCursor?: string | null;
}

export interface DocumentDetailResponse extends DocumentRecord {
  summary: DocumentSummary;
  actions?: ActionHistoryEntry[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  citations?: Citation[];
}

export interface Citation {
  label: string;
  chunkIndex: number;
  snippet: string;
}

export interface ChatResponse {
  answer: ChatMessage;
  relatedChunks: Citation[];
}

export interface EmailDraftRequest {
  clauseText?: string;
  description?: string;
}

export interface EmailDraft {
  documentId: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface EmailDraftResponse {
  draft: EmailDraft;
}

export interface ActionHistoryEntry {
  id: string;
  documentId: string;
  type: "summary" | "chat" | "email_draft";
  status: "pending" | "succeeded" | "failed";
  createdAt: string;
  metadata?: Record<string, unknown>;
}


