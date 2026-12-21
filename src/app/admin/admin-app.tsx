"use client";

import { ArrowLeft, CreditCard, LogOut, Plus, Search, Settings, Trash2, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { CEFR_LEVELS } from "@/features/levels";
import { AdminError, type PageMeta, adminRequest, readAdminKey, saveAdminKey } from "@/lib/admin/client";
import { type Field, type Resource, resourceByPath, resources } from "@/lib/admin/resources";
import { ApiError } from "@/lib/api/client";
import { authLogin } from "@/lib/api/endpoints";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { AdminPaymentsPanel, AdminSettingsPanel, AdminUsersPanel } from "./billing-panels";

type Row = Record<string, unknown> & { id: string };
type Status = "DRAFT" | "PUBLISHED" | "ARCHIVED";
const STATUSES: Status[] = ["PUBLISHED", "DRAFT", "ARCHIVED"];

export function AdminApp() {
  const auth = useAuth();
  const [key, setKey] = useState("");
  const [ready, setReady] = useState(false);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [loginError, setLoginError] = useState("");

  const verify = useCallback(async (candidate: string) => {
    try {
      const { data } = await adminRequest<Record<string, number>>(candidate, "summary");
      saveAdminKey(candidate);
      setKey(candidate);
      setCounts(data);
      setLoginError("");
    } catch (error) {
      saveAdminKey(null);
      setKey("");
      setLoginError(error instanceof AdminError ? error.message : "Could not sign in");
    }
  }, []);

  useEffect(() => {
    const stored = readAdminKey();
    const candidate = stored || (auth.isAdmin && auth.token ? `Bearer ${auth.token}` : "");
    // Restore the session key or admin JWT on load.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (candidate) void verify(candidate).finally(() => setReady(true));
    else if (!auth.loading) setReady(true);
  }, [verify, auth.isAdmin, auth.token, auth.loading]);

  if (!ready) return <p className="p-8 text-ink-soft">Loading…</p>;
  if (!key) return <SignIn onSubmit={verify} error={loginError} />;

  return (
    <Workspace
      adminKey={key}
      counts={counts ?? {}}
      refreshCounts={() => void adminRequest<Record<string, number>>(key, "summary").then(({ data }) => setCounts(data))}
      onSignOut={() => {
        saveAdminKey(null);
        setKey("");
      }}
    />
  );
}

function SignIn({ onSubmit, error }: { onSubmit: (credential: string) => void; error: string }) {
  const [mode, setMode] = useState<"login" | "key">("login");
  const [email, setEmail] = useState("admin@bolo.app");
  const [password, setPassword] = useState("");
  const [keyValue, setKeyValue] = useState("");
  const [localError, setLocalError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitEmailLogin(event: React.FormEvent) {
    event.preventDefault();
    setLocalError("");
    setBusy(true);
    try {
      const res = await authLogin({ email: email.trim(), password });
      if (res.user.role !== "ADMIN") {
        setLocalError("This account does not have ADMIN role.");
        return;
      }
      onSubmit(`Bearer ${res.accessToken}`);
    } catch (err) {
      setLocalError(err instanceof ApiError ? err.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-6 px-4">
      <div>
        <p className="text-sm font-semibold text-ink-soft">{siteConfig.name} admin</p>
        <h1 className="matra mt-2 text-h1">Admin Panel</h1>
        <p className="mt-2 text-ink-soft">
          Approve bKash payments, manage Pro users, configure payment settings, and edit learning content.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={cn("flex-1 rounded-control px-3 py-2 text-sm font-semibold", mode === "login" ? "bg-ink text-paper" : "bg-sheet hover:bg-mist/60")}
        >
          Admin Email
        </button>
        <button
          type="button"
          onClick={() => setMode("key")}
          className={cn("flex-1 rounded-control px-3 py-2 text-sm font-semibold", mode === "key" ? "bg-ink text-paper" : "bg-sheet hover:bg-mist/60")}
        >
          Admin API Key
        </button>
      </div>

      {mode === "login" ? (
        <form onSubmit={submitEmailLogin} className="sheet space-y-4 p-5">
          <label className="block">
            <span className="font-semibold">Admin email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          </label>
          <label className="block">
            <span className="font-semibold">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          </label>
          {localError || error ? <p role="alert" className="rounded-control bg-redpen-wash px-3 py-2 text-sm text-redpen">{localError || error}</p> : null}
          <button type="submit" disabled={busy} className="btn btn-ink w-full justify-center">
            {busy ? "Signing in…" : "Sign in to Admin"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (keyValue.trim()) onSubmit(keyValue.trim());
          }}
          className="sheet space-y-4 p-5"
        >
          <label className="block">
            <span className="font-semibold">Admin key</span>
            <input
              type="password"
              value={keyValue}
              onChange={(event) => setKeyValue(event.target.value)}
              autoComplete="off"
              className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          </label>
          {error ? <p role="alert" className="rounded-control bg-redpen-wash px-3 py-2 text-sm text-redpen">{error}</p> : null}
          <button type="submit" className="btn btn-ink w-full justify-center">Sign in with Key</button>
        </form>
      )}
      <p className="text-sm text-ink-soft">API: {siteConfig.apiUrl}</p>
    </main>
  );
}

function Workspace({
  adminKey,
  counts,
  refreshCounts,
  onSignOut,
}: {
  adminKey: string;
  counts: Record<string, number>;
  refreshCounts: () => void;
  onSignOut: () => void;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get("tab") || (params.get("r") ? "content" : "payments");
  const resource = resourceByPath(params.get("r")) ?? resources[1];
  const item = params.get("item");
  const creating = params.get("new") === "1";
  const go = (query: Record<string, string>) => router.push(`/admin?${new URLSearchParams(query).toString()}`, { scroll: false });
  const [flatRow, setFlatRow] = useState<Row | null>(null);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="border-b border-mist bg-sheet px-4 py-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="mb-5 flex items-center justify-between gap-2">
          <p className="font-bold">
            {siteConfig.bnName} <span className="font-semibold text-ink-soft">admin</span>
          </p>
          <button type="button" onClick={onSignOut} className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink">
            <LogOut className="size-4" aria-hidden />
            Sign out
          </button>
        </div>
        <nav aria-label="Membership and Billing" className="mb-5 border-b border-mist pb-4">
          <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-wider text-ink-soft">Billing &amp; Users</p>
          <ul className="flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-0.5 lg:overflow-visible lg:pb-0">
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => go({ tab: "payments" })}
                className={cn(
                  "flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm font-semibold",
                  tab === "payments" ? "bg-ink text-paper" : "hover:bg-mist/60",
                )}
              >
                <CreditCard className="size-4" aria-hidden />
                bKash Payments
              </button>
            </li>
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => go({ tab: "users" })}
                className={cn(
                  "flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm font-semibold",
                  tab === "users" ? "bg-ink text-paper" : "hover:bg-mist/60",
                )}
              >
                <Users className="size-4" aria-hidden />
                Users &amp; Pro
              </button>
            </li>
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => go({ tab: "settings" })}
                className={cn(
                  "flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm font-semibold",
                  tab === "settings" ? "bg-ink text-paper" : "hover:bg-mist/60",
                )}
              >
                <Settings className="size-4" aria-hidden />
                Payment Settings
              </button>
            </li>
          </ul>
        </nav>
        <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-wider text-ink-soft">Content</p>
        <nav aria-label="Content types">
          <ul className="flex gap-1 overflow-x-auto pb-2 lg:block lg:space-y-0.5 lg:overflow-visible lg:pb-0">
            {resources.map((entry) => (
              <li key={entry.path} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go({ r: entry.path })}
                  aria-current={entry.path === resource.path ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-control px-3 py-2 text-left text-sm font-semibold",
                    tab === "content" && entry.path === resource.path ? "bg-ink text-paper" : "hover:bg-mist/60",
                  )}
                >
                  <span>{entry.label}</span>
                  <span className="tabular-nums opacity-70">{counts[entry.countKey]?.toLocaleString("en") ?? ""}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {siteConfig.demoContent ? (
          <p className="mt-6 rounded-control bg-marigold-wash px-3 py-2 text-sm">
            This app build reads the built-in demo content. Set <code className="break-all">NEXT_PUBLIC_DEMO_CONTENT=false</code> so learners see your edits.
          </p>
        ) : null}
      </aside>

      <main className="mx-auto w-full min-w-0 px-4 py-6 sm:px-8 lg:w-[80%]">
        {tab === "payments" ? (
          <AdminPaymentsPanel adminKey={adminKey} />
        ) : tab === "users" ? (
          <AdminUsersPanel adminKey={adminKey} />
        ) : tab === "settings" ? (
          <AdminSettingsPanel adminKey={adminKey} />
        ) : creating || item || resource.singleton ? (
          <Editor
            key={`${resource.path}:${item ?? (creating ? "new" : "single")}`}
            adminKey={adminKey}
            resource={resource}
            slug={resource.singleton ? "default" : creating ? null : item}
            flatRow={resource.mode === "flat" ? flatRow : null}
            onDone={() => {
              refreshCounts();
              go({ r: resource.path });
            }}
            onBack={() => go({ r: resource.path })}
          />
        ) : (
          <List
            key={resource.path}
            adminKey={adminKey}
            resource={resource}
            onOpen={(row) => {
              setFlatRow(row);
              go({ r: resource.path, item: String(resource.mode === "content" ? row.slug : row.id) });
            }}
            onNew={() => go({ r: resource.path, new: "1" })}
          />
        )}
      </main>
    </div>
  );
}

function List({
  adminKey,
  resource,
  onOpen,
  onNew,
}: {
  adminKey: string;
  resource: Resource;
  onOpen: (row: Row) => void;
  onNew: () => void;
}) {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [meta, setMeta] = useState<PageMeta | undefined>();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      adminRequest<Row[]>(adminKey, resource.path, { query: { q, level, status, page, pageSize: 25 } })
        .then(({ data, meta: nextMeta }) => {
          if (cancelled) return;
          setRows(data);
          setMeta(nextMeta);
          setError("");
        })
        .catch((caught: unknown) => {
          if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not load");
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [adminKey, resource.path, q, level, status, page]);

  const titleOf = (row: Row) =>
    String(row.title ?? row.lemma ?? row.text ?? row.prompt ?? row.slug ?? row.id);
  const subtitleOf = (row: Row) => String(row.bnMeaning ?? row.bnTranslation ?? row.bnPrompt ?? row.slug ?? "");

  return (
    <section aria-labelledby="list-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="list-title" className="text-h1">{resource.label}</h1>
          <p className="text-ink-soft">{resource.bn}{meta ? `, ${meta.total.toLocaleString("en")} items` : ""}</p>
        </div>
        <button type="button" onClick={onNew} className="btn btn-ink">
          <Plus className="size-4" aria-hidden />
          New
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-control bg-sheet px-3 shadow-[inset_0_0_0_1.5px_var(--mist)]">
          <Search className="size-4 text-ink-soft" aria-hidden />
          <span className="sr-only">Search</span>
          <input
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              setPage(1);
            }}
            placeholder="Search"
            className="h-full min-w-0 flex-1 bg-transparent outline-none"
          />
        </label>
        <Select label="Level" value={level} onChange={(value) => { setLevel(value); setPage(1); }} options={["", ...CEFR_LEVELS]} />
        <Select label="Status" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={["", ...STATUSES]} />
      </div>

      {error ? <p role="alert" className="rounded-control bg-redpen-wash px-4 py-3 text-redpen">{error}</p> : null}
      {rows && rows.length === 0 ? <p className="text-ink-soft">Nothing matches. Clear the filters or add a new item.</p> : null}
      <ul className="divide-y divide-mist border-y border-mist">
        {rows?.map((row) => (
          <li key={row.id}>
            <button type="button" onClick={() => onOpen(row)} className="flex w-full items-center gap-4 px-2 py-3 text-left hover:bg-mist/40">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{titleOf(row)}</span>
                <span className="block truncate text-sm text-ink-soft">{subtitleOf(row)}</span>
              </span>
              {row.level ? <span className="shrink-0 rounded-full bg-mist px-2 py-0.5 text-xs font-bold">{String(row.level)}</span> : null}
              {row.status && row.status !== "PUBLISHED" ? (
                <span className="shrink-0 rounded-full bg-marigold-wash px-2 py-0.5 text-xs font-bold">{String(row.status)}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {meta && meta.totalPages > 1 ? (
        <div className="mt-4 flex items-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn btn-quiet">Previous</button>
          <span className="text-sm text-ink-soft">
            Page {meta.page} of {meta.totalPages}
          </span>
          <button type="button" disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)} className="btn btn-quiet">Next</button>
        </div>
      ) : null}
    </section>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <label className="flex min-h-11 items-center gap-2 rounded-control bg-sheet px-3 text-sm shadow-[inset_0_0_0_1.5px_var(--mist)]">
      <span className="font-semibold text-ink-soft">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="min-h-10 bg-transparent font-semibold outline-none">
        {options.map((option) => (
          <option key={option} value={option}>
            {option || "All"}
          </option>
        ))}
      </select>
    </label>
  );
}

// ── Editor ──────────────────────────────────────────────────────────────────────────────────────

/** Turns a document value into the text shown in its form field. */
function toText(field: Field, value: unknown): string {
  if (value === undefined || value === null) return field.kind === "json" ? "" : "";
  if (field.kind === "json") return JSON.stringify(value, null, 2);
  if (field.kind === "list") return Array.isArray(value) ? value.join("\n") : String(value);
  if (field.kind === "paragraphs") return Array.isArray(value) ? value.join("\n\n") : String(value);
  return String(value);
}

/** Turns form text back into a document value; throws with a readable message on bad JSON. */
function fromText(field: Field, text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return field.kind === "list" || field.kind === "paragraphs" ? [] : undefined;
  switch (field.kind) {
    case "number":
      return Number(trimmed);
    case "list":
      return trimmed.split("\n").map((line) => line.trim()).filter(Boolean);
    case "paragraphs":
      return trimmed.split(/\n\s*\n/).map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
    case "json":
      try {
        return JSON.parse(trimmed);
      } catch {
        throw new Error(`“${field.label}” is not valid JSON.`);
      }
    default:
      return trimmed;
  }
}

function Editor({
  adminKey,
  resource,
  slug,
  flatRow,
  onDone,
  onBack,
}: {
  adminKey: string;
  resource: Resource;
  slug: string | null;
  flatRow: Row | null;
  onDone: () => void;
  onBack: () => void;
}) {
  const creating = slug === null;
  const [doc, setDoc] = useState<Record<string, unknown> | null>(creating ? resource.template : null);
  const [status, setStatus] = useState<Status>("PUBLISHED");
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [raw, setRaw] = useState(false);
  const [rawText, setRawText] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  // Load the existing item.
  useEffect(() => {
    if (creating) return;
    let cancelled = false;
    const load = async () => {
      if (resource.mode === "flat") {
        if (!flatRow) throw new Error("Open this item from the list to edit it.");
        return { document: flatRow as Record<string, unknown>, itemStatus: (flatRow.status as Status) ?? "PUBLISHED" };
      }
      if (resource.mode === "word") {
        const { data } = await adminRequest<{ word: Record<string, unknown>; status: Status }>(adminKey, `${resource.path}/${slug}`);
        return { document: data.word, itemStatus: data.status };
      }
      const { data } = await adminRequest<{ data: Record<string, unknown>; status: Status }>(adminKey, `${resource.path}/${slug}`);
      return { document: data.data, itemStatus: data.status };
    };
    load()
      .then(({ document, itemStatus }) => {
        if (cancelled) return;
        setDoc(document);
        setStatus(itemStatus);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not load");
      });
    return () => {
      cancelled = true;
    };
  }, [adminKey, resource, slug, creating, flatRow]);

  // Field texts follow the loaded document.
  useEffect(() => {
    if (!doc) return;
    // Deriving editable text from a freshly loaded document.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTexts(Object.fromEntries(resource.fields.map((field) => [field.key, toText(field, doc[field.key])])));
    setRawText(JSON.stringify(doc, null, 2));
  }, [doc, resource.fields]);

  /** The document as it would be saved, from either the form or the raw JSON. */
  const build = (): Record<string, unknown> => {
    if (raw) {
      try {
        return JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        throw new Error("The raw JSON is not valid.");
      }
    }
    const next: Record<string, unknown> = { ...(doc ?? {}) };
    for (const field of resource.fields) {
      const value = fromText(field, texts[field.key] ?? "");
      if (value === undefined) delete next[field.key];
      else next[field.key] = value;
    }
    return next;
  };

  const save = async () => {
    setError("");
    setFieldErrors({});
    let document: Record<string, unknown>;
    try {
      document = build();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Check the form");
      return;
    }
    setSaving(true);
    try {
      if (resource.mode === "content") {
        const body = { data: document, status };
        if (resource.singleton) await adminRequest(adminKey, `${resource.path}/default`, { method: "PUT", body });
        else if (creating) await adminRequest(adminKey, resource.path, { method: "POST", body });
        else await adminRequest(adminKey, `${resource.path}/${slug}`, { method: "PUT", body });
      } else if (resource.mode === "word") {
        const body = { word: document, status };
        if (creating) await adminRequest(adminKey, resource.path, { method: "POST", body });
        else await adminRequest(adminKey, `${resource.path}/${slug}`, { method: "PUT", body });
      } else {
        const body: Record<string, unknown> = { status };
        for (const field of resource.fields) if (document[field.key] !== undefined) body[field.key] = document[field.key];
        if (creating) await adminRequest(adminKey, resource.path, { method: "POST", body });
        else await adminRequest(adminKey, `${resource.path}/${slug}`, { method: "PUT", body });
      }
      onDone();
    } catch (caught) {
      if (caught instanceof AdminError) {
        setError(caught.message);
        setFieldErrors(caught.errors ?? {});
      } else setError("Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!slug || !window.confirm("Delete this item? Learners will no longer see it. This can't be undone.")) return;
    try {
      await adminRequest(adminKey, `${resource.path}/${slug}`, { method: "DELETE" });
      onDone();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete");
    }
  };

  const idLocked = !creating && resource.idField !== "";

  return (
    <section aria-labelledby="editor-title" className="w-full">
      {!resource.singleton ? (
        <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          {resource.label}
        </button>
      ) : null}
      <h1 id="editor-title" className="text-h1">
        {resource.singleton ? resource.label : creating ? `New: ${resource.label.toLowerCase()}` : String(doc?.title ?? doc?.lemma ?? doc?.bn ?? slug ?? "")}
      </h1>

      {error ? (
        <div role="alert" className="mt-4 rounded-control bg-redpen-wash px-4 py-3 text-redpen">
          <p className="font-semibold">{error}</p>
          {Object.keys(fieldErrors).length ? (
            <ul className="mt-1 list-disc pl-5 text-sm">
              {Object.entries(fieldErrors).map(([path, messages]) => (
                <li key={path}>
                  <code>{path}</code>: {messages.join(", ")}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {!doc ? (
        !error ? <p className="mt-6 text-ink-soft">Loading…</p> : null
      ) : (
        <form
          className="mt-6 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Select label="Status" value={status} onChange={(value) => setStatus(value as Status)} options={STATUSES} />
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={raw}
                onChange={(event) => {
                  if (event.target.checked) {
                    try {
                      setRawText(JSON.stringify(build(), null, 2));
                    } catch {
                      // Keep the last good JSON.
                    }
                  } else {
                    try {
                      setDoc(JSON.parse(rawText) as Record<string, unknown>);
                    } catch {
                      setError("The raw JSON is not valid.");
                      return;
                    }
                  }
                  setRaw(event.target.checked);
                }}
                className="size-4"
              />
              Edit raw JSON
            </label>
          </div>

          {raw ? (
            <textarea
              aria-label="Raw JSON"
              value={rawText}
              onChange={(event) => setRawText(event.target.value)}
              spellCheck={false}
              rows={28}
              className="block w-full rounded-control bg-sheet p-3 font-mono text-sm shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          ) : (
            resource.fields.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={texts[field.key] ?? ""}
                disabled={idLocked && field.key === resource.idField}
                onChange={(value) => setTexts((current) => ({ ...current, [field.key]: value }))}
              />
            ))
          )}

          <div className="flex flex-wrap gap-3 border-t border-mist pt-5">
            <button type="submit" disabled={saving} className="btn btn-ink">
              {saving ? "Saving…" : creating ? "Create" : "Save changes"}
            </button>
            {!creating && !resource.singleton ? (
              <button type="button" onClick={() => void remove()} className="btn btn-quiet text-redpen">
                <Trash2 className="size-4" aria-hidden />
                Delete
              </button>
            ) : null}
          </div>
        </form>
      )}
    </section>
  );
}

function FieldInput({ field, value, disabled, onChange }: { field: Field; value: string; disabled: boolean; onChange: (value: string) => void }) {
  const id = `field-${field.key}`;
  const inputClass =
    "mt-1 block w-full rounded-control bg-sheet px-3 py-2 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)] disabled:opacity-60";
  const multiline = field.kind === "textarea" || field.kind === "list" || field.kind === "paragraphs" || field.kind === "json";
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {field.label}
        {field.required ? <span className="text-redpen"> *</span> : null}
      </label>
      {field.hint ? <p className="text-sm text-ink-soft">{field.hint}</p> : null}
      {field.kind === "level" || field.kind === "select" ? (
        <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className={cn(inputClass, "min-h-11")}>
          {!field.required ? <option value="">None</option> : null}
          {(field.kind === "level" ? CEFR_LEVELS : (field.options ?? [])).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          rows={field.kind === "json" ? Math.min(18, Math.max(4, value.split("\n").length + 1)) : field.kind === "paragraphs" ? 12 : 4}
          spellCheck={field.kind !== "json"}
          className={cn(inputClass, field.kind === "json" && "font-mono text-sm")}
        />
      ) : (
        <input
          id={id}
          type={field.kind === "number" ? "number" : "text"}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "min-h-11")}
        />
      )}
    </div>
  );
}
