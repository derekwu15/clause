from rq import Queue
from redis import Redis

from .config import get_settings

settings = get_settings()

redis_conn = Redis.from_url(settings.redis_url)
job_queue = Queue("documents", connection=redis_conn)


def enqueue_extract_text(document_id: int):
    """Public helper used by the API to enqueue the initial job."""
    return job_queue.enqueue("app.jobs.extract_text", document_id)


def extract_text(document_id: int):
    """
    Worker job: fetch raw file from S3, extract text, create DocumentText chunks,
    and enqueue embedding + summary jobs.

    NOTE: implementation intentionally left as a stub for MVP scaffolding.
    """
    # TODO: load Document, download file from S3, extract text, create chunks.
    # Then enqueue embed_document(document_id) and/or generate_summary(document_id).
    return f"extract_text stub for document {document_id}"


def embed_document(document_id: int):
    """
    Worker job: embed text chunks and store vectors in the database.
    """
    # TODO: call embeddings API and persist vectors.
    return f"embed_document stub for document {document_id}"


def generate_summary(document_id: int):
    """
    Worker job: call LLMClient.summarize_document and persist structured summary.
    """
    # TODO: run LLM summarization and write Summary row.
    return f"generate_summary stub for document {document_id}"



