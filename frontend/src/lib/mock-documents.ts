import type {
  DocumentDetailResponse,
  DocumentRecord,
} from "@/types/documents";

const baseMockDocuments: DocumentDetailResponse[] = [
  {
    id: "1",
    userId: "demo-user",
    name: "Apartment Lease - 123 Main St",
    fileName: "lease-main.pdf",
    docType: "lease",
    status: "ready",
    uploadedAt: "2024-01-15T00:00:00Z",
    summaryPreview: "1-year lease, $1,200/month, 2BR apartment",
    summary: {
      keyDates: [
        { label: "Lease Start", value: "Feb 1, 2024" },
        { label: "Lease End", value: "Jan 31, 2025" },
        { label: "Security Deposit Due", value: "Jan 25, 2024" },
      ],
      financialTerms: [
        { label: "Monthly Rent", value: "$1,200" },
        { label: "Security Deposit", value: "$1,200" },
        { label: "Late Fee", value: "$50 after 5 days" },
      ],
      obligations: [
        "Maintain premises in clean condition",
        "Pay utilities except water",
        "Provide 60 days notice before moving out",
      ],
      risks: [
        { level: "medium", text: "Automatic renewal if no notice" },
        { level: "low", text: "Landlord may enter with 24-hour notice" },
      ],
    },
    actions: [
      {
        id: "act-1",
        documentId: "1",
        type: "summary",
        status: "succeeded",
        createdAt: "2024-01-15T00:05:00Z",
      },
      {
        id: "act-2",
        documentId: "1",
        type: "chat",
        status: "succeeded",
        createdAt: "2024-01-16T15:30:00Z",
        metadata: { question: "When is rent due?" },
      },
    ],
  },
  {
    id: "2",
    userId: "demo-user",
    name: "Tech Corp Job Offer",
    fileName: "tech-offer.pdf",
    docType: "job_offer",
    status: "ready",
    uploadedAt: "2024-01-18T00:00:00Z",
    summaryPreview: "$85K base, $5K signing bonus, 2K RSUs",
    summary: {
      keyDates: [
        { label: "Start Date", value: "Mar 1, 2024" },
        { label: "Offer Expires", value: "Feb 15, 2024" },
      ],
      financialTerms: [
        { label: "Base Salary", value: "$85,000" },
        { label: "Signing Bonus", value: "$5,000" },
        { label: "RSUs", value: "2,000 over 4 years" },
      ],
      obligations: [
        "Sign confidentiality agreement",
        "Return equipment upon exit",
      ],
      risks: [
        { level: "high", text: "1-year non-compete within 50 miles" },
      ],
    },
    actions: [
      {
        id: "act-3",
        documentId: "2",
        type: "summary",
        status: "succeeded",
        createdAt: "2024-01-18T00:04:00Z",
      },
    ],
  },
  {
    id: "3",
    userId: "demo-user",
    name: "Student Housing Agreement",
    fileName: "housing-agreement.pdf",
    docType: "lease",
    status: "processing",
    uploadedAt: "2024-01-20T00:00:00Z",
    summaryPreview: "Analysis in progress...",
    summary: {
      keyDates: [],
      financialTerms: [],
      obligations: [],
      risks: [],
    },
    actions: [
      {
        id: "act-4",
        documentId: "3",
        type: "summary",
        status: "pending",
        createdAt: "2024-01-20T00:01:00Z",
      },
    ],
  },
];

export const mockDocumentDetails = baseMockDocuments;

export const mockDocumentList: DocumentRecord[] = baseMockDocuments.map(
  ({ actions, ...rest }) => ({
    ...rest,
  })
);


