"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, X, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClients } from "@/lib/api";
import type { UploadResponse } from "@/types/documents";
import { toast } from "sonner";

const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const isAcceptedFile = (file: File) =>
  ACCEPTED_FILE_TYPES.includes(file.type) ||
  file.name.toLowerCase().endsWith(".txt");

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UploadModal({ open, onOpenChange }: UploadModalProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] =
    useState<"queued" | "processing" | "completed" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMockResponse, setIsMockResponse] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (isAcceptedFile(file)) {
        setErrorMessage(null);
        setSelectedFile(file);
      } else {
        setErrorMessage("Please upload a PDF, DOCX, or TXT file.");
      }
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (isAcceptedFile(file)) {
        setErrorMessage(null);
        setSelectedFile(file);
      } else {
        setErrorMessage("Please upload a PDF, DOCX, or TXT file.");
      }
    }
  };

  const simulateUploadProgress = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + 7;
      });
    }, 200);
    return interval;
  };

  const attemptUpload = async (): Promise<{ data: UploadResponse; mocked: boolean }> => {
    if (!selectedFile) {
      throw new Error("No file selected");
    }
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("document_type", "lease");

    try {
      setIsMockResponse(false);
      const response = await apiClients.uploadDocument(formData);
      return { data: response, mocked: false };
    } catch (error) {
      console.warn("Upload failed, falling back to mock response", error);
      setErrorMessage(
        "Backend is offline, using a simulated upload so you can keep building the UI."
      );
      toast("Mock upload mode", {
        description: "Backend offline, simulating upload locally.",
      });
      return {
        data: {
          documentId: crypto.randomUUID(),
          jobId: `mock-job-${Date.now()}`,
        },
        mocked: true,
      };
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || uploading) return;

    setErrorMessage(null);
    setUploading(true);
    setJobId(null);
    setJobStatus("queued");
    const progressInterval = simulateUploadProgress();

    try {
      const { data, mocked } = await attemptUpload();
      setIsMockResponse(mocked);
      setJobId(data.jobId ?? `job-${Date.now()}`);
      setUploadProgress(100);
      setUploadComplete(true);
      setJobStatus("processing");
      toast.success(mocked ? "Upload simulated" : "Upload queued", {
        description: mocked
          ? "Document will open with sample analysis."
          : "We’ll redirect once processing begins.",
      });

      setTimeout(() => {
        setJobStatus("completed");
        router.push(`/document/${data.documentId}`);
        handleClose();
      }, 2000);
    } catch (err) {
      console.error(err);
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
      setJobStatus(null);
      setJobId(null);
      toast.error("Upload failed", {
        description: err instanceof Error ? err.message : "Unexpected error",
      });
    } finally {
      clearInterval(progressInterval);
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setUploading(false);
    setUploadProgress(0);
    setUploadComplete(false);
    setJobId(null);
    setJobStatus(null);
    setErrorMessage(null);
    setIsMockResponse(false);
    onOpenChange(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogDescription>
            Upload a lease or job offer in PDF or DOCX format
          </DialogDescription>
        </DialogHeader>

        {!uploadComplete ? (
          <div className="space-y-4">
            {errorMessage && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
            {!selectedFile ? (
              <div
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors",
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm font-medium mb-1">
                  Drop your file here or click to browse
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  PDF or DOCX files only
                </p>
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".pdf,.docx"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload">
                  <Button variant="secondary" size="sm" asChild>
                    <span>Select File</span>
                  </Button>
                </label>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-lg border bg-muted/50 p-4">
                  <FileText className="h-8 w-8 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  {!uploading && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedFile(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {uploading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Uploading...</span>
                      <span className="font-medium">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={handleUpload}
                    disabled={uploading}
                    className="flex-1"
                  >
                    {uploading ? "Uploading..." : "Upload & Analyze"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleClose}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <div className="mb-2 rounded-full bg-green-100 p-3 dark:bg-green-900/20">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Upload Complete!</h3>
              <p className="text-sm text-muted-foreground">
                We queued your document for analysis. You’ll land on the detail page once it’s ready.
              </p>
            </div>
            {jobId && (
              <div className="w-full rounded-lg border bg-muted/40 p-4 text-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Job ID</span>
                  <span className="font-mono text-xs">{jobId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="capitalize">
                    {jobStatus ?? "queued"}
                  </Badge>
                </div>
                {isMockResponse && (
                  <p className="text-xs text-muted-foreground">
                    Mock mode active: backend wiring not ready yet.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
