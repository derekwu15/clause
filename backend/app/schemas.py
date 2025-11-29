from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


DocumentKind = Literal["lease", "job_offer", "internship", "other"]
DocumentStatus = Literal["uploaded", "queued", "processing", "ready", "error"]


class SummaryEntry(BaseModel):
    label: str
    value: str
    context: Optional[str] = None


class RiskEntry(BaseModel):
    level: Literal["low", "medium", "high"]
    text: str
    clauseReference: Optional[str] = None


class DocumentSummary(BaseModel):
    keyDates: list[SummaryEntry] = Field(default_factory=list)
    financialTerms: list[SummaryEntry] = Field(default_factory=list)
    obligations: list[str] = Field(default_factory=list)
    risks: list[RiskEntry] = Field(default_factory=list)
    lastGeneratedAt: Optional[datetime] = None
    sourceDocumentId: Optional[str] = None


class DocumentRecord(BaseModel):
    id: str
    userId: Optional[str] = None
    name: str
    fileName: str
    docType: DocumentKind
    status: DocumentStatus
    uploadedAt: datetime
    updatedAt: Optional[datetime] = None
    s3Url: Optional[str] = None
    summary: Optional[DocumentSummary] = None
    summaryPreview: Optional[str] = None
    lastJobId: Optional[str] = None

    class Config:
        from_attributes = True


class UploadResponse(BaseModel):
    documentId: str
    jobId: Optional[str] = None


class DocumentListResponse(BaseModel):
    documents: list[DocumentRecord]
    nextCursor: Optional[str] = None


class DocumentDetailResponse(DocumentRecord):
    summary: DocumentSummary


class Citation(BaseModel):
    label: Optional[str] = None
    chunkIndex: int
    snippet: str


class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant", "system"]
    content: str
    createdAt: datetime
    citations: Optional[list[Citation]] = None


class ChatResponse(BaseModel):
    answer: ChatMessage
    relatedChunks: list[Citation]


class ChatRequest(BaseModel):
    question: str


class EmailDraftRequest(BaseModel):
    clause: Optional[str] = None
    description: Optional[str] = None


class EmailDraft(BaseModel):
    documentId: str
    subject: str
    body: str
    createdAt: datetime


class EmailDraftResponse(BaseModel):
    draft: EmailDraft



