"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Copy, Loader2, Sparkles } from "lucide-react";
import { apiClients } from "@/lib/api";
import type { EmailDraft } from "@/types/documents";
import { toast } from "sonner";

interface EmailDraftModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: string;
  documentName: string;
}

const buildMockDraft = (
  documentId: string,
  documentName: string,
  clauseText: string,
  description: string
): EmailDraft => {
  const summary = clauseText || description || "the clause we discussed";
  return {
    documentId,
    subject: `Clarification needed regarding ${documentName}`,
    body: `Hi there,\n\nI hope you're well. I'm reviewing ${documentName} and had a question about ${summary}. Could you clarify the intent of this clause and let me know if there is any flexibility?\n\nThank you for your help!\n`,
    createdAt: new Date().toISOString(),
  };
};

export function EmailDraftModal({
  open,
  onOpenChange,
  documentId,
  documentName,
}: EmailDraftModalProps) {
  const [clauseText, setClauseText] = useState("");
  const [description, setDescription] = useState("");
  const [draft, setDraft] = useState<EmailDraft | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMockResponse, setIsMockResponse] = useState(false);

  const resetState = () => {
    setClauseText("");
    setDescription("");
    setDraft(null);
    setError(null);
    setIsMockResponse(false);
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetState();
      onOpenChange(false);
    } else {
      onOpenChange(true);
    }
  };

  const handleGenerate = async () => {
    if (!clauseText.trim() && !description.trim()) {
      setError("Provide either highlighted clause text or a short description.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await apiClients.generateEmailDraft(documentId, {
        clause: clauseText || undefined,
        description: description || undefined,
      });
      setDraft(response.draft);
      setIsMockResponse(false);
      toast.success("Draft ready", {
        description: "Review the subject and body, then copy into your email client.",
      });
    } catch (err) {
      console.warn("Email draft API unavailable, using mock response", err);
      setDraft(buildMockDraft(documentId, documentName, clauseText, description));
      setIsMockResponse(true);
      setError("Backend email API offline — using a simulated draft.");
      toast("Mock draft generated", {
        description: "Replace with live API once backend is available.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch {
      // ignore clipboard errors for now
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Generate Clarifying Email</DialogTitle>
          <DialogDescription>
            Describe the clause or paste the text you want to follow up on. Clause will draft a polite email template.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {error && (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="clause-text">Clause excerpt (optional)</Label>
            <Textarea
              id="clause-text"
              placeholder="Paste the specific clause text you want clarified..."
              value={clauseText}
              onChange={(e) => setClauseText(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="clause-description">Context / question</Label>
            <Textarea
              id="clause-description"
              placeholder="Short summary of what you need to ask..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Drafting...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Email
              </>
            )}
          </Button>

          {draft && (
            <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Draft Preview</p>
                {isMockResponse && (
                  <Badge variant="secondary" className="text-[10px]">
                    Mock
                  </Badge>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">Subject</Label>
                <div className="flex gap-2">
                  <Textarea value={draft.subject} readOnly rows={2} />
                  <Button variant="secondary" size="icon" onClick={() => copyToClipboard(draft.subject)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">Body</Label>
                <div className="flex gap-2">
                  <Textarea value={draft.body} readOnly rows={8} />
                  <Button variant="secondary" size="icon" onClick={() => copyToClipboard(draft.body)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


