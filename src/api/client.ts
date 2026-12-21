import { ApiError } from "../lib/sanitize";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(
  /\/+$/,
  "",
);

let authTokenGetter: () => string | null = () => null;
let onUnauthorizedHandler: () => void = () => {};

export function configureApiClient(opts: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void {
  authTokenGetter = opts.getToken;
  onUnauthorizedHandler = opts.onUnauthorized;
}

export function getAuthToken(): string | null {
  return authTokenGetter();
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
  extraHeaders?: Record<string, string>;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, skipAuth, extraHeaders, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(extraHeaders ?? {}),
    ...(customHeaders as Record<string, string> | undefined),
  };

  const token = skipAuth ? null : authTokenGetter();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const detail =
      payload && typeof payload === "object" && "detail" in payload && typeof (payload as { detail: unknown }).detail === "string"
        ? (payload as { detail: string }).detail
        : "Request failed";

    if (response.status === 401 && !skipAuth) {
      onUnauthorizedHandler();
    }
    throw new ApiError(response.status, detail);
  }

  return payload as T;
}

