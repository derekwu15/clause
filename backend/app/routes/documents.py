from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..jobs import enqueue_extract_text

router = APIRouter(prefix="/documents", tags=["documents"])


DbDep = Annotated[Session, Depends(get_db)]


@router.post("/upload", response_model=schemas.UploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    db: DbDep = Depends(),
):
    """
    POST /upload

    - Accepts a multipart file
    - Creates a Document row
    - (Future) uploads to S3 + enqueues extract_text(document_id)
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing file name")

    doc = models.Document(
        file_name=file.filename,
        uploaded_at=datetime.utcnow(),
        status="uploaded",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Enqueue background processing job (stub)
    job = enqueue_extract_text(doc.id)

    return schemas.UploadResponse(documentId=str(doc.id), jobId=str(job.id))


@router.get("/", response_model=schemas.DocumentListResponse)
async def list_documents(db: DbDep = Depends()):
    docs = db.query(models.Document).order_by(models.Document.uploaded_at.desc()).all()

    records: list[schemas.DocumentRecord] = []
    for d in docs:
        summary = d.summary.summary_json if d.summary else None
        preview = None
        if summary and isinstance(summary, dict):
            # naive preview from first financial term or key date
            financial = summary.get("financialTerms") or []
            key_dates = summary.get("keyDates") or []
            if financial:
                preview = f"{financial[0].get('label')}: {financial[0].get('value')}"
            elif key_dates:
                preview = f"{key_dates[0].get('label')}: {key_dates[0].get('value')}"

        records.append(
            schemas.DocumentRecord(
                id=str(d.id),
                userId=str(d.user_id) if d.user_id else None,
                name=d.file_name,
                fileName=d.file_name,
                docType="lease",  # TODO: infer from upload metadata
                status=d.status,  # type: ignore[arg-type]
                uploadedAt=d.uploaded_at,
                updatedAt=None,
                s3Url=d.s3_url,
                summaryPreview=preview,
            )
        )

    return schemas.DocumentListResponse(documents=records, nextCursor=None)


@router.get("/{document_id}", response_model=schemas.DocumentDetailResponse)
async def get_document(document_id: int, db: DbDep = Depends()):
    doc = (
        db.query(models.Document)
        .filter(models.Document.id == document_id)
        .outerjoin(models.Summary)
        .one_or_none()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    raw_summary = doc.summary.summary_json if doc.summary else {}
    summary = schemas.DocumentSummary.model_validate(raw_summary or {})

    record = schemas.DocumentDetailResponse(
        id=str(doc.id),
        userId=str(doc.user_id) if doc.user_id else None,
        name=doc.file_name,
        fileName=doc.file_name,
        docType="lease",  # TODO: infer
        status=doc.status,  # type: ignore[arg-type]
        uploadedAt=doc.uploaded_at,
        updatedAt=None,
        s3Url=doc.s3_url,
        summary=summary,
        summaryPreview=None,
        lastJobId=None,
    )
    return record


@router.post("/{document_id}/summarize")
async def trigger_summarize(document_id: int, db: DbDep = Depends()):
    # TODO: enqueue generate_summary(document_id)
    doc = db.query(models.Document).filter(models.Document.id == document_id).one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    job = enqueue_extract_text(doc.id)
    return {"job_id": str(job.id)}


@router.post("/{document_id}/chat", response_model=schemas.ChatResponse)
async def chat_with_document(
    document_id: int,
    payload: schemas.ChatRequest,
    db: DbDep = Depends(),
):
    # NOTE: this currently returns a mocked answer; wire RAG later.
    if not db.query(models.Document).filter(models.Document.id == document_id).first():
        raise HTTPException(status_code=404, detail="Document not found")

    now = datetime.utcnow()
    citation = schemas.Citation(
        label="Mock summary",
        chunkIndex=0,
        snippet="This is a placeholder snippet; real implementation will cite document chunks.",
    )
    answer = schemas.ChatMessage(
        id="mock-chat",
        role="assistant",
        content=f"(Mock) Answer to: {payload.question}",
        createdAt=now,
        citations=[citation],
    )
    return schemas.ChatResponse(answer=answer, relatedChunks=[citation])


@router.post("/{document_id}/email_draft", response_model=schemas.EmailDraftResponse)
async def generate_email_draft(
    document_id: int,
    payload: schemas.EmailDraftRequest,
    db: DbDep = Depends(),
):
    doc = db.query(models.Document).filter(models.Document.id == document_id).one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    summary = payload.clause or payload.description or "the clause we discussed"
    now = datetime.utcnow()
    draft = schemas.EmailDraft(
        documentId=str(doc.id),
        subject=f"Clarification about {doc.file_name}",
        body=(
            f"Hi there,\n\nI'm reviewing {doc.file_name} and had a question about {summary}.\n"
            "Could you clarify the intent of this clause and whether there is any flexibility?\n\n"
            "Thank you!"
        ),
        createdAt=now,
    )
    return schemas.EmailDraftResponse(draft=draft)



