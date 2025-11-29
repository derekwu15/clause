"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { LucideIcon } from "lucide-react";
import {
  Sparkles,
  Upload,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageCircle,
  RefreshCw,
  Mail,
} from "lucide-react";
import { UploadModal } from "@/components/upload-modal";
import { apiClients } from "@/lib/api";
import { mockDocumentList } from "@/lib/mock-documents";
import type { DocumentRecord, DocumentStatus } from "@/types/documents";

type StatusConfig = {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  icon: LucideIcon;
};

const statusConfig: Record<DocumentStatus, StatusConfig> = {
  uploaded: {
    label: "Uploaded",
    variant: "outline",
    icon: Upload,
  },
  queued: {
    label: "Queued",
    variant: "outline",
    icon: Clock,
  },
  processing: {
    label: "Processing",
    variant: "secondary",
    icon: Clock,
  },
  ready: {
    label: "Ready",
    variant: "default",
    icon: CheckCircle,
  },
  error: {
    label: "Needs Attention",
    variant: "destructive",
    icon: AlertCircle,
  },
};

export default function DashboardPage() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMockData, setIsMockData] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchDocuments = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClients.listDocuments();
        if (!mounted) return;
        setDocuments(response.documents);
        setIsMockData(false);
      } catch (err) {
        console.warn("Falling back to mock documents", err);
        if (!mounted) return;
        setDocuments(mockDocumentList);
        setIsMockData(true);
        setError("Backend API is offline, showing sample documents.");
      } finally {
        mounted && setIsLoading(false);
      }
    };

    fetchDocuments();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-xl font-semibold">Clause</span>
            </Link>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" disabled title="Auth coming soon">
                Settings
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Documents</h1>
            <p className="text-muted-foreground">
              Manage and analyze your leases and job offers
            </p>
          </div>
          <Button onClick={() => setIsUploadModalOpen(true)} size="lg">
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={`skeleton-${idx}`} className="animate-pulse">
                <CardHeader>
                  <div className="h-5 w-1/2 bg-muted rounded mb-2" />
                  <div className="h-4 w-1/3 bg-muted rounded" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="h-4 w-full bg-muted rounded" />
                  <div className="h-4 w-3/4 bg-muted rounded" />
                  <div className="h-4 w-1/2 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : documents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => {
              const status = statusConfig[doc.status];
              const StatusIcon = status.icon;
              const summary = doc.summary;

              return (
                <Card key={doc.id} className="flex h-full flex-col border-border/80 shadow-sm">
                  <CardHeader className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-lg">
                          <Link href={`/document/${doc.id}`} className="hover:underline">
                            {doc.name}
                          </Link>
                        </CardTitle>
                        <CardDescription className="mt-1 capitalize">
                          {doc.docType.replace("_", " ")}
                        </CardDescription>
                      </div>
                      <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                      <Badge variant={status.variant} className="gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </div>
                    {doc.summaryPreview && (
                      <p className="text-sm text-muted-foreground">{doc.summaryPreview}</p>
                    )}
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col space-y-3">
                    {summary && summary.keyDates.length > 0 ? (
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">
                            Key Dates
                          </p>
                          <ul className="mt-2 space-y-1 text-sm">
                            {summary.keyDates.slice(0, 2).map((date) => (
                              <li key={`${doc.id}-${date.label}`} className="flex items-center justify-between gap-2">
                                <span className="text-muted-foreground">{date.label}</span>
                                <span>{date.value}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        {summary.financialTerms.length > 0 && (
                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                              Financial Terms
                            </p>
                            <ul className="mt-2 space-y-1 text-sm">
                              {summary.financialTerms.slice(0, 2).map((term) => (
                                <li key={`${doc.id}-${term.label}`} className="flex items-center justify-between gap-2">
                                  <span className="text-muted-foreground">{term.label}</span>
                                  <span>{term.value}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Summary is still generating. You’ll get a notification when it’s ready.
                      </p>
                    )}

                    <Separator className="my-2" />

                    <div className="grid gap-2 sm:grid-cols-2">
                      <Button size="sm" asChild>
                        <Link href={`/document/${doc.id}`}>View Details</Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled
                        title="Chat API will wire up once backend is live"
                      >
                        <MessageCircle className="mr-1.5 h-4 w-4" />
                        Chat
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled
                        title="Regenerate will call /summarize when backend is ready"
                      >
                        <RefreshCw className="mr-1.5 h-4 w-4" />
                        Regenerate
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled
                        title="Email draft workflow coming soon"
                      >
                        <Mail className="mr-1.5 h-4 w-4" />
                        Email Draft
                      </Button>
                    </div>
                  </CardContent>
                  {isMockData && (
                    <p className="px-6 pb-4 text-xs text-muted-foreground">
                      Sample data (API offline)
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="py-16">
            <CardContent className="flex flex-col items-center justify-center text-center">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                Upload your first lease or job offer to get started with AI-powered analysis
              </p>
              <Button onClick={() => setIsUploadModalOpen(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Document
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      <UploadModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
      />
    </div>
  );
}
