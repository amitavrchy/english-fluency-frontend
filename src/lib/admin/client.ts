import { siteConfig } from "@/config/site";

/**
 * Admin API client (english-fluency-backend `/admin/*`).
 * Accepts either a JWT token prefixed with `Bearer ` (from Admin email/password login)
 * or a raw `ADMIN_API_KEY` sent via `x-admin-key`.
 */

const KEY = "bolo.admin.credential";

export function readAdminKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveAdminKey(key: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (key) window.sessionStorage.setItem(KEY, key);
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the key only lives in memory for this page.
  }
}

export class AdminError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AdminError";
  }
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export async function adminRequest<T>(
  credential: string,
  path: string,
  init?: { method?: string; body?: unknown; query?: Record<string, string | number | undefined> },
): Promise<{ data: T; meta?: PageMeta }> {
  const url = new URL(`${siteConfig.apiUrl.replace(/\/$/, "")}/admin/${path.replace(/^\//, "")}`);
  for (const [name, value] of Object.entries(init?.query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(name, String(value));
  }
  const authHeaders: Record<string, string> = credential.startsWith("Bearer ")
    ? { authorization: credential }
    : { "x-admin-key": credential };

  let response: Response;
  try {
    response = await fetch(url, {
      method: init?.method ?? "GET",
      headers: { "content-type": "application/json", ...authHeaders },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new AdminError(`Cannot reach the API at ${siteConfig.apiUrl}. Is the backend running?`, 0);
  }
  const body = (await response.json().catch(() => null)) as
    | { success: true; data: T; meta?: PageMeta }
    | { success: false; message: string; errors?: Record<string, string[]> }
    | null;
  if (!response.ok || !body || body.success !== true) {
    const failure = body && body.success === false ? body : null;
    throw new AdminError(failure?.message ?? `Request failed (${response.status})`, response.status, failure?.errors);
  }
  return { data: body.data, meta: body.meta };
}
