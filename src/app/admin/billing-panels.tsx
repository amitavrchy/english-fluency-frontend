"use client";

import { CheckCircle2, Clock, Crown, RefreshCw, Save, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminError, adminRequest } from "@/lib/admin/client";
import type { MembershipTier, PaymentStatus } from "@/lib/api/types";
import { cn } from "@/lib/utils";

interface AdminPaymentRow {
  id: string;
  planCode: string;
  amountBdt: number;
  paymentMethod: string;
  bkashNumberUsed: string | null;
  senderPhone: string | null;
  transactionId: string;
  status: PaymentStatus;
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  user: {
    id: string;
    email: string | null;
    name: string;
    membershipTier: MembershipTier;
    membershipExpiresAt: string | null;
  };
}

interface AdminPaymentsResponse {
  counts: { PENDING: number; APPROVED: number; REJECTED: number; ALL: number };
  items: AdminPaymentRow[];
}

interface AdminUserRow {
  id: string;
  email: string | null;
  name: string;
  role: string;
  membershipTier: MembershipTier;
  membershipExpiresAt: string | null;
  isProActive: boolean;
  createdAt: string;
  paymentCount?: number;
  _count?: { paymentRequests?: number };
}

interface AdminSettingsData {
  bkashNumber: string;
  bkashAccountType: string;
  monthlyPriceBdt: number;
}

export function AdminPaymentsPanel({ adminKey }: { adminKey: string }) {
  const [filter, setFilter] = useState<"PENDING" | "APPROVED" | "REJECTED" | "ALL">("PENDING");
  const [data, setData] = useState<AdminPaymentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminRequest<AdminPaymentRow[] | AdminPaymentsResponse>(adminKey, "payments", {
        query: { status: filter },
      });
      const metaCounts = (res.meta as { counts?: AdminPaymentsResponse["counts"] } | undefined)?.counts;
      const items = Array.isArray(res.data) ? res.data : (res.data?.items ?? []);
      const counts = metaCounts ?? (!Array.isArray(res.data) ? res.data?.counts : undefined) ?? {
        PENDING: 0,
        APPROVED: 0,
        REJECTED: 0,
        ALL: items.length,
      };
      setData({ items, counts });
    } catch (err) {
      setError(err instanceof AdminError ? err.message : "Could not load payments");
    } finally {
      setLoading(false);
    }
  }, [adminKey, filter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function approve(id: string) {
    setBusyId(id);
    setError("");
    try {
      await adminRequest(adminKey, `payments/${id}/approve`, { method: "POST" });
      await load();
    } catch (err) {
      setError(err instanceof AdminError ? err.message : "Approve failed");
    } finally {
      setBusyId(null);
    }
  }

  async function reject(id: string) {
    setBusyId(id);
    setError("");
    try {
      await adminRequest(adminKey, `payments/${id}/reject`, {
        method: "POST",
        body: { adminNote: rejectNotes[id]?.trim() || undefined },
      });
      await load();
    } catch (err) {
      setError(err instanceof AdminError ? err.message : "Reject failed");
    } finally {
      setBusyId(null);
    }
  }

  const tabs: Array<{ key: "PENDING" | "APPROVED" | "REJECTED" | "ALL"; label: string }> = [
    { key: "PENDING", label: "Pending" },
    { key: "APPROVED", label: "Approved" },
    { key: "REJECTED", label: "Rejected" },
    { key: "ALL", label: "All" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="matra text-h1">bKash Payments</h1>
          <p className="text-sm text-ink-soft">Verify submitted bKash Transaction IDs and activate 30-day Pro memberships.</p>
        </div>
        <button type="button" onClick={() => void load()} className="btn btn-quiet text-sm">
          <RefreshCw className="size-4" aria-hidden />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
              filter === tab.key ? "bg-ink text-paper" : "bg-sheet hover:bg-mist/60",
            )}
          >
            {tab.label}
            {data ? ` (${data.counts?.[tab.key] ?? 0})` : ""}
          </button>
        ))}
      </div>

      {error ? <p role="alert" className="rounded-control bg-redpen-wash px-4 py-3 text-sm text-redpen">{error}</p> : null}

      {loading ? (
        <p className="text-ink-soft">Loading payments…</p>
      ) : !data || data.items.length === 0 ? (
        <div className="sheet p-6 text-ink-soft">No {filter.toLowerCase()} payment requests found.</div>
      ) : (
        <ul className="space-y-3">
          {data.items.map((item) => (
            <li key={item.id} className="sheet p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-lg font-bold">{item.transactionId}</span>
                    <span className="rounded-full bg-marigold-wash px-2.5 py-0.5 text-xs font-bold">
                      ৳{item.amountBdt}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
                        item.status === "APPROVED" && "bg-leaf/15 text-leaf",
                        item.status === "PENDING" && "bg-marigold-wash text-ink",
                        item.status === "REJECTED" && "bg-redpen-wash text-redpen",
                      )}
                    >
                      {item.status === "APPROVED" ? <CheckCircle2 className="size-3" aria-hidden /> : null}
                      {item.status === "PENDING" ? <Clock className="size-3" aria-hidden /> : null}
                      {item.status === "REJECTED" ? <XCircle className="size-3" aria-hidden /> : null}
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold">
                    {item.user.name}{" "}
                    <span className="font-normal text-ink-soft">({item.user.email ?? "no email"})</span>
                  </p>
                  <p className="text-xs text-ink-soft">
                    Submitted {new Date(item.createdAt).toLocaleString("en-GB")}
                    {item.senderPhone ? ` · Sender: ${item.senderPhone}` : ""}
                    {item.bkashNumberUsed ? ` · To: ${item.bkashNumberUsed}` : ""}
                  </p>
                  {item.adminNote ? <p className="text-xs text-redpen">Admin note: {item.adminNote}</p> : null}
                </div>

                {item.status === "PENDING" ? (
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void approve(item.id)}
                        className="btn btn-marigold text-sm"
                      >
                        <CheckCircle2 className="size-4" aria-hidden />
                        {busyId === item.id ? "Working…" : "Approve (+30d Pro)"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void reject(item.id)}
                        className="btn btn-quiet text-sm text-redpen"
                      >
                        <XCircle className="size-4" aria-hidden />
                        Reject
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Optional reject reason…"
                      value={rejectNotes[item.id] ?? ""}
                      onChange={(e) => setRejectNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      className="w-56 rounded-control bg-paper px-3 py-1.5 text-xs shadow-[inset_0_0_0_1px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
                    />
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminUsersPanel({ adminKey }: { adminKey: string }) {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminRequest<AdminUserRow[]>(adminKey, "users");
      setUsers(res.data);
    } catch (err) {
      setError(err instanceof AdminError ? err.message : "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function setTier(id: string, membershipTier: MembershipTier, days = 30) {
    setBusyId(id);
    setError("");
    try {
      await adminRequest(adminKey, `users/${id}/membership`, {
        method: "PATCH",
        body: { membershipTier, days },
      });
      await load();
    } catch (err) {
      setError(err instanceof AdminError ? err.message : "Could not update user membership");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="matra text-h1">Users &amp; Memberships</h1>
          <p className="text-sm text-ink-soft">View registered learners, Pro expiry dates, and manually toggle Pro access.</p>
        </div>
        <button type="button" onClick={() => void load()} className="btn btn-quiet text-sm">
          <RefreshCw className="size-4" aria-hidden />
          Refresh
        </button>
      </div>

      {error ? <p role="alert" className="rounded-control bg-redpen-wash px-4 py-3 text-sm text-redpen">{error}</p> : null}

      {loading ? (
        <p className="text-ink-soft">Loading users…</p>
      ) : (
        <div className="sheet overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-mist text-xs uppercase text-ink-soft">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">Payments</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-xs text-ink-soft">{u.email ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{u.role}</td>
                  <td className="px-4 py-3">
                    {u.isProActive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-marigold px-2.5 py-0.5 text-xs font-bold text-on-marigold">
                        <Crown className="size-3" aria-hidden />
                        PRO
                      </span>
                    ) : (
                      <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold">FREE</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">
                    {u.membershipExpiresAt ? new Date(u.membershipExpiresAt).toLocaleDateString("en-GB") : "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{u._count?.paymentRequests ?? u.paymentCount ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== "ADMIN" ? (
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => void setTier(u.id, "PRO", 30)}
                          className="rounded-control bg-marigold-wash px-2.5 py-1 text-xs font-semibold hover:bg-marigold"
                        >
                          +30d Pro
                        </button>
                        {u.membershipTier === "PRO" ? (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => void setTier(u.id, "FREE")}
                            className="rounded-control bg-mist/60 px-2.5 py-1 text-xs font-semibold hover:bg-mist"
                          >
                            Set Free
                          </button>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-xs text-ink-soft">Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminSettingsPanel({ adminKey }: { adminKey: string }) {
  const [bkashNumber, setBkashNumber] = useState("");
  const [bkashAccountType, setBkashAccountType] = useState("Personal");
  const [monthlyPriceBdt, setMonthlyPriceBdt] = useState("100");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    adminRequest<AdminSettingsData>(adminKey, "settings")
      .then(({ data }) => {
        setBkashNumber(data.bkashNumber);
        setBkashAccountType(data.bkashAccountType);
        setMonthlyPriceBdt(String(data.monthlyPriceBdt));
      })
      .catch((err) => setError(err instanceof AdminError ? err.message : "Could not load settings"))
      .finally(() => setLoading(false));
  }, [adminKey]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const price = Number.parseInt(monthlyPriceBdt, 10);
      await adminRequest(adminKey, "settings", {
        method: "PATCH",
        body: {
          bkashNumber: bkashNumber.trim(),
          bkashAccountType: bkashAccountType.trim(),
          monthlyPriceBdt: Number.isFinite(price) && price > 0 ? price : 100,
        },
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof AdminError ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg space-y-5">
      <div>
        <h1 className="matra text-h1">Payment Settings</h1>
        <p className="text-sm text-ink-soft">
          Configure the bKash number and monthly Pro price shown to learners on <code>/pricing</code>.
        </p>
      </div>

      {loading ? (
        <p className="text-ink-soft">Loading settings…</p>
      ) : (
        <form onSubmit={onSubmit} className="sheet space-y-4 p-6">
          <label className="block">
            <span className="text-sm font-semibold">bKash Number</span>
            <input
              type="text"
              required
              value={bkashNumber}
              onChange={(e) => setBkashNumber(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 font-mono shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">bKash Account Type</span>
            <select
              value={bkashAccountType}
              onChange={(e) => setBkashAccountType(e.target.value)}
              className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            >
              <option value="Personal">Personal</option>
              <option value="Merchant">Merchant</option>
              <option value="Agent">Agent</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Monthly Price (BDT ৳)</span>
            <input
              type="number"
              min={1}
              required
              value={monthlyPriceBdt}
              onChange={(e) => setMonthlyPriceBdt(e.target.value)}
              className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          </label>
          {error ? <p role="alert" className="rounded-control bg-redpen-wash px-3 py-2 text-sm text-redpen">{error}</p> : null}
          {saved ? <p role="status" className="rounded-control bg-leaf/15 px-3 py-2 text-sm font-semibold text-leaf">Settings saved live!</p> : null}
          <button type="submit" disabled={saving} className="btn btn-ink">
            <Save className="size-4" aria-hidden />
            {saving ? "Saving…" : "Save Settings"}
          </button>
        </form>
      )}
    </div>
  );
}
