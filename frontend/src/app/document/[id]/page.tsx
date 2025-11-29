"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sparkles,
  ArrowLeft,
  Calendar,
  DollarSign,
  FileText,
  AlertTriangle,
  Mail,
  Download,
  RefreshCw,
} from "lucide-react";
import { ChatInterface } from "@/components/chat-interface";
import { EmailDraftModal } from "@/components/email-draft-modal";
import { toast } from "sonner";
import { apiClients } from "@/lib/api";
import { mockDocumentDetails } from "@/lib/mock-documents";
import type { DocumentDetailResponse } from "@/types/documents";

const riskColors = {
  low: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800",
  high: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800",
};

const getQuestionMetadata = (metadata?: Record<string, unknown>) => {
  const value = metadata?.["question"];
  return typeof value === "string" ? value : undefined;
};

export default function DocumentDetailPage() {
  const params = useParams();
  const documentId = params.id as string | undefined;
  const [document, setDocument] = useState<DocumentDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMockData, setIsMockData] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  useEffect(() => {
    if (!documentId) return;

    let active = true;
    const fetchDocument = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiClients.getDocument(documentId);
        if (!active) return;
        setDocument(data);
        setIsMockData(false);
      } catch (err) {
        console.warn("Falling back to mock document detail", err);
        const fallback = mockDocumentDetails.find((doc) => doc.id === documentId);
        if (!active) return;
        if (fallback) {
          setDocument(fallback);
          setIsMockData(true);
          setError("Backend API is offline, using sample analysis.");
        } else {
          setError("Document not found.");
        }
      } finally {
        active && setIsLoading(false);
      }
    };

    fetchDocument();

    return () => {
      active = false;
    };
  }, [documentId]);

  const handleRegenerateSummary = async () => {
    if (!documentId) return;
    setIsRegenerating(true);
    try {
      // Placeholder for POST /documents/:id/summarize
      await new Promise((resolve) => setTimeout(resolve, 1200));
      toast.success("Summary regeneration queued", {
        description: "We’ll refresh this page once the backend finishes processing.",
      });
    } catch (error) {
      toast.error("Unable to queue summary", {
        description: error instanceof Error ? error.message : "Unexpected error",
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  if (!documentId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <h2 className="text-2xl font-bold">Missing document ID</h2>
          <Link href="/dashboard">
            <Button variant="link">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading document...</p>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <h2 className="text-2xl font-bold">Document not found</h2>
          <Link href="/dashboard">
            <Button variant="link">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </Link>
              <div className="hidden sm:flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="font-semibold">Clause</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled title="Export coming soon">
                <Download className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </div>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="secondary" className="capitalize">
                  {document.docType.replace("_", " ")}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Uploaded {new Date(document.uploadedAt).toLocaleDateString()}
                </span>
                <Badge variant="outline" className="ml-auto">
                  ID: {document.id}
                </Badge>
              </div>
              <h1 className="text-3xl font-bold tracking-tight mb-4">{document.name}</h1>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleRegenerateSummary} disabled={isRegenerating}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  {isRegenerating ? "Queuing..." : "Regenerate Summary"}
                </Button>
                <Button variant="secondary" onClick={() => setIsEmailModalOpen(true)}>
                  <Mail className="mr-2 h-4 w-4" />
                  Generate Clarification Email
                </Button>
              </div>
              {isMockData && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Showing mock analysis until the backend API is available.
                </p>
              )}
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle>Key Dates</CardTitle>
                </div>
                <CardDescription>Important deadlines and dates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {document.summary.keyDates.length > 0 ? (
                    document.summary.keyDates.map((date) => (
                      <div key={date.label} className="space-y-1">
                        <p className="text-sm font-medium">{date.label}</p>
                        <p className="text-sm text-muted-foreground">{date.value}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No dates extracted yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <CardTitle>Financial Terms</CardTitle>
                </div>
                <CardDescription>Money matters and payments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {document.summary.financialTerms.length > 0 ? (
                    document.summary.financialTerms.map((term) => (
                      <div key={term.label} className="space-y-1">
                        <p className="text-sm font-medium">{term.label}</p>
                        <p className="text-sm text-muted-foreground">{term.value}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">Financial summary pending analysis.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <CardTitle>Your Obligations</CardTitle>
                </div>
                <CardDescription>What you're responsible for</CardDescription>
              </CardHeader>
              <CardContent>
                {document.summary.obligations.length > 0 ? (
                  <ul className="space-y-3">
                    {document.summary.obligations.map((obligation) => (
                      <li key={obligation} className="flex gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span className="text-sm">{obligation}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">Obligations will appear here once analysis finishes.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                  <CardTitle>Risks & Considerations</CardTitle>
                </div>
                <CardDescription>Important things to be aware of</CardDescription>
              </CardHeader>
              <CardContent>
                {document.summary.risks.length > 0 ? (
                  <div className="space-y-3">
                    {document.summary.risks.map((risk, index) => (
                      <div
                        key={`${risk.text}-${index}`}
                        className={`p-3 rounded-lg border ${riskColors[risk.level]}`}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs font-semibold uppercase mb-1">
                              {risk.level} Risk
                            </p>
                            <p className="text-sm">{risk.text}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Risks will surface here when Clause detects unusual clauses.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Actions</CardTitle>
                <CardDescription>Monitoring summary runs, chats, and drafts</CardDescription>
              </CardHeader>
              <CardContent>
                {document.actions && document.actions.length > 0 ? (
                  <div className="space-y-3">
                    {document.actions.map((action) => {
                      const questionText = getQuestionMetadata(action.metadata);
                      return (
                        <div
                          key={action.id}
                          className="rounded-lg border bg-muted/40 px-4 py-3 text-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="capitalize">{action.type.replace("_", " ")}</span>
                            <Badge
                              variant={
                                action.status === "succeeded"
                                  ? "default"
                                  : action.status === "pending"
                                  ? "secondary"
                                  : "destructive"
                              }
                            >
                              {action.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(action.createdAt).toLocaleString()}
                          </p>
                          {questionText && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Q: {questionText}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No actions recorded yet. Try regenerating the summary once the backend is live.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Document Info</CardTitle>
                  <CardDescription>File metadata & status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">File</span>
                    <span>{document.fileName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant="secondary" className="capitalize">
                      {document.status}
                    </Badge>
                  </div>
                  <Separator />
                  <p className="text-xs text-muted-foreground">
                    Raw files are stored securely in S3. Once the backend is hooked up you’ll see download links here.
                  </p>
                </CardContent>
              </Card>

              <ChatInterface documentId={documentId} documentName={document.name} />
            </div>
          </div>
        </div>
        <EmailDraftModal
          open={isEmailModalOpen}
          onOpenChange={setIsEmailModalOpen}
          documentId={document.id}
          documentName={document.name}
        />
      </main>
    </div>
  );
}
