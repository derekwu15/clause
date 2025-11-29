import type {
  ChatResponse,
  DocumentDetailResponse,
  DocumentListResponse,
  EmailDraftRequest,
  EmailDraftResponse,
  UploadResponse,
} from "@/types/documents";

const DEFAULT_BASE_URL = "http://localhost:5000";

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_BASE_URL,
  timeoutMs: 10_000,
};

export const apiRoutes = {
  upload: () => `${API_CONFIG.baseUrl}/upload`,
  documents: () => `${API_CONFIG.baseUrl}/documents`,
  document: (id: string) => `${API_CONFIG.baseUrl}/documents/${id}`,
  summarize: (id: string) =>
    `${API_CONFIG.baseUrl}/documents/${id}/summarize`,
  chat: (id: string) => `${API_CONFIG.baseUrl}/documents/${id}/chat`,
  emailDraft: (id: string) =>
    `${API_CONFIG.baseUrl}/documents/${id}/email_draft`,
};

type AuthResolver = () => string | null | Promise<string | null>;

let authTokenResolver: AuthResolver | null = null;

export const setAuthTokenResolver = (resolver: AuthResolver | null) => {
  authTokenResolver = resolver;
};

export class ApiError extends Error {
  status: number;
  body?: string;

  constructor(message: string, status: number, body?: string) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  skipAuth?: boolean;
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Request timed out")), timeoutMs)
  );
  return Promise.race([promise, timeoutPromise]);
}

const wait = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export async function apiRequest<T>(
  input: string,
  init?: ApiRequestOptions
): Promise<T> {
  const {
    timeoutMs = API_CONFIG.timeoutMs,
    retries = 0,
    retryDelayMs = 300,
    skipAuth,
    ...requestOptions
  } = init ?? {};

  const executeRequest = async (): Promise<T> => {
    const controller = new AbortController();
    const isFormDataBody =
      typeof FormData !== "undefined" && requestOptions.body instanceof FormData;

    const headers: Record<string, string> = {
      ...(requestOptions.headers as Record<string, string> | undefined),
    };

    if (!isFormDataBody) {
      headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
    }

    if (!skipAuth && authTokenResolver) {
      const token = await Promise.resolve(authTokenResolver());
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    const requestInit: RequestInit = {
      ...requestOptions,
      headers,
      signal: controller.signal,
    };

    try {
      const response = await withTimeout(
        fetch(input, requestInit),
        timeoutMs
      );
      const responseText = await response.text();
      if (!response.ok) {
        throw new ApiError(
          `Request failed (${response.status}): ${response.statusText}`,
          response.status,
          responseText
        );
      }
      return responseText ? (JSON.parse(responseText) as T) : ({} as T);
    } finally {
      controller.abort();
    }
  };

  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await executeRequest();
    } catch (error) {
      const shouldRetry =
        attempt < retries &&
        (!(error instanceof ApiError) || error.status >= 500);

      if (!shouldRetry) {
        throw error;
      }

      attempt += 1;
      await wait(retryDelayMs * attempt);
    }
  }
}

export const apiClients = {
  uploadDocument: (formData: FormData) =>
    apiRequest<UploadResponse>(apiRoutes.upload(), {
      method: "POST",
      body: formData,
    }),
  listDocuments: () =>
    apiRequest<DocumentListResponse>(apiRoutes.documents(), {
      retries: 1,
    }),
  getDocument: (id: string) =>
    apiRequest<DocumentDetailResponse>(apiRoutes.document(id), {
      retries: 1,
    }),
  sendChat: (id: string, question: string) =>
    apiRequest<ChatResponse>(apiRoutes.chat(id), {
      method: "POST",
      body: JSON.stringify({ question }),
      retries: 1,
    }),
  generateEmailDraft: (id: string, payload: EmailDraftRequest) =>
    apiRequest<EmailDraftResponse>(apiRoutes.emailDraft(id), {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

