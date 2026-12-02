import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiGet, apiGetPage, buildUrl } from "@/lib/api/client";

afterEach(() => vi.restoreAllMocks());

function mockFetch(body: unknown, status = 200) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));
}

describe("api client", () => {
  it("builds URLs and skips empty query values", () => {
    expect(buildUrl("/vocabulary/words", { level: "B1", q: "", page: 2 }, "http://x/api/v1/")).toBe(
      "http://x/api/v1/vocabulary/words?level=B1&page=2",
    );
  });

  it("unwraps the success envelope", async () => {
    mockFetch({ success: true, data: { ok: 1 } });
    expect(await apiGet("/health")).toEqual({ ok: 1 });
  });

  it("returns items and meta for paginated endpoints", async () => {
    const meta = { page: 1, pageSize: 20, total: 1, totalPages: 1 };
    mockFetch({ success: true, data: [{ id: "a" }], meta });
    expect(await apiGetPage("/vocabulary/words")).toEqual({ items: [{ id: "a" }], meta });
  });

  it("throws ApiError with the backend message and code", async () => {
    mockFetch({ success: false, statusCode: 400, code: "VALIDATION", message: "Validation failed" }, 400);
    await expect(apiGet("/x")).rejects.toMatchObject({ status: 400, code: "VALIDATION", message: "Validation failed" });
  });

  it("maps network failures to ApiError(NETWORK)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fail"))));
    await expect(apiGet("/x")).rejects.toBeInstanceOf(ApiError);
  });
});
