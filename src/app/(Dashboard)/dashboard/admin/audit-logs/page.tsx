"use client";

import { useEffect, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

interface AuditLog {
  _id?: string;
  action: string;
  actorId?: string | null;
  actorName?: string;
  actorRole?: string | null;
  target?: string | null;
  targetId?: string | null;
  details?: string;
  createdAt?: string;
}

const actionLabels: Record<string, string> = {
  "doctor.application.status": "Doctor application",
  "hospital.registration.status": "Hospital registration",
  "user.role.updated": "User role",
  "settings.updated": "System settings",
  "booking.created": "Appointment created",
  "booking.status": "Appointment status",
  "medical.updated": "Medical record",
  "prescription.created": "Prescription",
  "hospital.doctor.added": "Doctor added",
  "hospital.doctor.removed": "Doctor removed",
};

const actionDot: Record<string, string> = {
  "doctor.application.status": "bg-teal-600",
  "hospital.registration.status": "bg-rose-600",
  "user.role.updated": "bg-violet-600",
  "settings.updated": "bg-amber-500",
  "booking.created": "bg-sky-600",
  "booking.status": "bg-sky-600",
  "medical.updated": "bg-emerald-600",
  "prescription.created": "bg-teal-600",
  "hospital.doctor.added": "bg-rose-600",
  "hospital.doctor.removed": "bg-red-500",
};

const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading audit logs" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="h-20 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
    <div className="h-96 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
  </div>
);

const AdminAuditLogsPage = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/admin/audit-logs?limit=200`,
          { signal: controller.signal },
        );
        const result = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          data?: AuditLog[];
        } | null;

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Could not load audit logs.");
        }

        setLogs(Array.isArray(result.data) ? result.data : []);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load audit logs.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [refreshKey]);

  const actions = Array.from(new Set(logs.map((log) => log.action))).sort();
  const term = search.trim().toLowerCase();
  const filteredLogs = logs.filter((log) => {
    if (actionFilter !== "all" && log.action !== actionFilter) return false;
    if (!term) return true;

    return `${log.actorName ?? ""} ${log.details ?? ""} ${log.action} ${
      log.target ?? ""
    }`
      .toLowerCase()
      .includes(term);
  });

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <p>{error}</p>
        <button
          className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-3 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100"
          onClick={() => setRefreshKey((current) => current + 1)}
          type="button"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            A chronological record of approvals, role changes, appointments,
            and system updates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-white px-4 py-2.5 text-sm text-zinc-600 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="font-semibold text-zinc-900">{logs.length}</span>
            <span>entries</span>
          </span>
          <button
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
            onClick={() => setRefreshKey((current) => current + 1)}
            type="button"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_260px]">
          <label className="relative block">
            <span className="sr-only">Search audit logs</span>
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
              <svg
                aria-hidden="true"
                className="size-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-4 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by actor or detail…"
              type="search"
              value={search}
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by action</span>
            <select
              className="h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              onChange={(event) => setActionFilter(event.target.value)}
              value={actionFilter}
            >
              <option value="all">All actions</option>
              {actions.map((action) => (
                <option key={action} value={action}>
                  {actionLabels[action] ?? action}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-700">No activity yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Approvals, role changes, and other actions will be recorded here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <ul className="divide-y divide-zinc-100">
            {filteredLogs.map((log, index) => (
              <li
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
                key={log._id ?? `${log.action}-${log.createdAt}-${index}`}
              >
                <div className="flex min-w-0 gap-3">
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      actionDot[log.action] ?? "bg-zinc-400"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900">
                      {log.details || actionLabels[log.action] || log.action}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {log.actorName || "System"}
                      {log.actorRole ? ` · ${log.actorRole}` : ""}
                      {log.target ? ` · ${log.target}` : ""}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-zinc-400 sm:pl-4 sm:text-right">
                  {formatDateTime(log.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLogsPage;
