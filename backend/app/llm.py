from typing import Sequence

from .schemas import DocumentSummary, Citation, ChatMessage, EmailDraft


class LLMClient:
  """
  Thin abstraction around your LLM provider(s).

  Start with simple, predictable mock behavior so the API is testable
  before wiring real OpenAI/Anthropic calls.
  """

  async def summarize_document(self, text: str) -> DocumentSummary:
    # TODO: replace with real LLM call
    return DocumentSummary(
      keyDates=[],
      financialTerms=[],
      obligations=[],
      risks=[],
    )

  async def answer_question(
    self,
    context_chunks: Sequence[str],
    question: str,
  ) -> tuple[ChatMessage, list[Citation]]:
    # TODO: use embeddings + LLM for RAG
    dummy_citation = Citation(
      label="Mock clause",
      chunkIndex=0,
      snippet="This is a placeholder citation. Replace with real document text.",
    )
    answer = ChatMessage(
      id="mock-answer",
      role="assistant",
      content="This is a mocked answer from LLMClient. Wire real RAG later.",
      createdAt=__import__("datetime").datetime.utcnow(),
      citations=[dummy_citation],
    )
    return answer, [dummy_citation]

  async def draft_email(self, clause: str | None, description: str | None, document_name: str) -> EmailDraft:
    summary = clause or description or "the clause we discussed"
    now = __import__("datetime").datetime.utcnow()
    return EmailDraft(
      documentId="0",
      subject=f"Clarification about {document_name}",
      body=(
        f"Hi there,\n\nI'm reviewing {document_name} and had a question about {summary}.\n"
        "Could you clarify the intent of this clause and whether there is any flexibility?\n\n"
        "Thank you!"
      ),
      createdAt=now,
    )



