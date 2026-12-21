import { siteConfig } from "@/config/site";
import type { ApiEnvelope, ApiErrorBody, Paged } from "./types";

const AUTH_TOKEN_KEY = "bolo.auth.token";

export function readAuthToken(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    else window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Storage blocked: ignore.
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | undefined>;

export function buildUrl(path: string, query?: Query, base: string = siteConfig.apiUrl): string {
  const url = new URL(`${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request<T>(path: string, init?: RequestInit, query?: Query): Promise<ApiEnvelope<T>> {
  const token = readAuthToken();
  const authHeader: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {};
  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...init,
      headers: { "content-type": "application/json", ...authHeader, ...init?.headers },
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?", 0, "NETWORK");
  }
  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | ApiErrorBody | null;
  if (!response.ok || !body || body.success !== true) {
    const error = body && body.success === false ? body : null;
    throw new ApiError(
      error?.message ?? `Request failed (${response.status})`,
      response.status,
      error?.code ?? "UNKNOWN",
    );
  }
  return body;
}

/** GET returning the unwrapped `data`. */
export async function apiGet<T>(path: string, query?: Query): Promise<T> {
  return (await request<T>(path, undefined, query)).data;
}

/** GET for paginated endpoints: `{ items, meta }`. */
export async function apiGetPage<T>(path: string, query?: Query): Promise<Paged<T>> {
  const body = await request<T[]>(path, undefined, query);
  return { items: body.data, meta: body.meta };
}

export async function apiPost<T>(path: string, payload: unknown): Promise<T> {
  return (await request<T>(path, { method: "POST", body: JSON.stringify(payload) })).data;
}

export async function apiPatch<T>(path: string, payload: unknown): Promise<T> {
  return (await request<T>(path, { method: "PATCH", body: JSON.stringify(payload) })).data;
}
