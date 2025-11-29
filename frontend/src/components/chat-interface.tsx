"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, User, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClients } from "@/lib/api";
import type { ChatMessage, Citation } from "@/types/documents";

interface ChatInterfaceProps {
  documentId: string;
  documentName: string;
}

type ResponseSource = "api" | "mock";

const greetingMessage = (documentName: string): ChatMessage => ({
  id: `greeting-${documentName}`,
  role: "assistant",
  content: `Hi! I'm Clause. I've analyzed ${documentName} and can answer any follow-up questions you have.`,
  createdAt: new Date().toISOString(),
});

const storageKey = (documentId: string) => `clause-chat-${documentId}`;

const buildMockAnswer = (
  question: string,
  documentName: string
): { message: ChatMessage } => {
  const lower = question.toLowerCase();
  let content =
    `Here's what I can share about ${documentName}. ` +
    "I'm simulating an answer until the backend chat API is online. ";

  if (lower.includes("cancel") || lower.includes("terminate")) {
    content +=
      "The agreement requires a 60-day written notice before termination to avoid automatic renewal.";
  } else if (lower.includes("deposit") || lower.includes("refund")) {
    content +=
      "The security deposit matches one month's payment and should be refunded within 30 days of move-out, minus documented damages.";
  } else if (lower.includes("salary") || lower.includes("compensation") || lower.includes("bonus")) {
    content +=
      "Compensation includes base pay, the listed signing bonus, and equity that vests over four years.";
  } else {
    content +=
      "Once the backend is wired up I will cite exact clauses, but for now I recommend reviewing the Key Dates and Obligations sections.";
  }

  const message: ChatMessage = {
    id: `mock-${Date.now()}`,
    role: "assistant",
    content,
    createdAt: new Date().toISOString(),
    citations: [
      {
        label: "Summary",
        chunkIndex: 0,
        snippet: "Mock citation placeholder — real citations will reference document chunks.",
      },
    ],
  };

  return { message };
};

export function ChatInterface({ documentId, documentName }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([greetingMessage(documentName)]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastResponseMeta, setLastResponseMeta] = useState<{
    source: ResponseSource;
    at: string;
    citations: Citation[];
  } | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load cached conversation when document changes
  useEffect(() => {
    const loadHistory = () => {
      try {
        const cached = sessionStorage.getItem(storageKey(documentId));
        if (cached) {
          setMessages(JSON.parse(cached));
        } else {
          setMessages([greetingMessage(documentName)]);
        }
      } catch {
        setMessages([greetingMessage(documentName)]);
      }
    };

    loadHistory();
    setLastResponseMeta(null);
    setLastError(null);
  }, [documentId, documentName]);

  // Persist conversation
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey(documentId), JSON.stringify(messages));
    } catch {
      // ignore storage errors
    }
  }, [messages, documentId]);

  // Auto-scroll to the newest message
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector<HTMLElement>(
        "[data-radix-scroll-area-viewport]"
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "inherit";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const question = input.trim();
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setLastError(null);

    try {
      const response = await apiClients.sendChat(documentId, question);
      const assistantMessage: ChatMessage = {
        ...response.answer,
        id: response.answer.id ?? `assistant-${Date.now()}`,
        role: "assistant",
        createdAt: response.answer.createdAt ?? new Date().toISOString(),
        citations: response.answer.citations ?? response.relatedChunks,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setLastResponseMeta({
        source: "api",
        at: assistantMessage.createdAt,
        citations: assistantMessage.citations ?? [],
      });
    } catch (error) {
      console.warn("Chat API unavailable, returning mock answer", error);
      const mockResponse = buildMockAnswer(question, documentName);
      setMessages((prev) => [...prev, mockResponse.message]);
      setLastResponseMeta({
        source: "mock",
        at: mockResponse.message.createdAt,
        citations: mockResponse.message.citations ?? [],
      });
      setLastError("Backend chat API offline — using a simulated answer for now.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="flex flex-col h-[640px]">
      <CardHeader className="border-b">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle>Ask Clause</CardTitle>
        </div>
        <CardDescription>Ask questions about {documentName}</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {lastError && (
          <div className="mx-4 mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {lastError}
          </div>
        )}
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[85%] rounded-lg px-4 py-2.5 text-sm",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  {message.role === "assistant" &&
                    message.citations &&
                    message.citations.length > 0 && (
                      <div className="mt-2 rounded-md bg-background/60 p-2 text-xs text-muted-foreground space-y-1">
                        {message.citations.map((citation, idx) => (
                          <div key={`${message.id}-${idx}`} className="flex items-start gap-2">
                            <Link2 className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                            <div>
                              <p className="font-medium">
                                {citation.label ?? `Clause ${citation.chunkIndex + 1}`}
                              </p>
                              <p className="text-[11px]">{citation.snippet}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>

                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                </div>
                <div className="max-w-[85%] rounded-lg bg-muted px-4 py-2.5">
                  <div className="flex gap-1">
                    <div
                      className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <div
                      className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <div
                      className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about this document..."
              className="min-h-[60px] max-h-[120px] resize-none"
              disabled={isLoading}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-[60px] w-[60px] shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </CardContent>

      {lastResponseMeta && (
        <div className="border-t bg-muted/30 px-4 py-3 text-xs text-muted-foreground space-y-1">
          <p>
            Last answer from {lastResponseMeta.source === "api" ? "backend" : "mock data"} ·{" "}
            {new Date(lastResponseMeta.at).toLocaleTimeString()}
          </p>
          {lastResponseMeta.citations.length > 0 && (
            <p>
              Citations:{" "}
              {lastResponseMeta.citations
                .map((citation) => citation.label ?? `Clause ${citation.chunkIndex + 1}`)
                .join(", ")}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

