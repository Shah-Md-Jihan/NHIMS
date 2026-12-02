"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type Role = "admin" | "patient" | "doctor" | "hospital";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  patientId?: string | null;
  emailVerified: boolean;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

const roleStyles: Record<Role, string> = {
  admin: "bg-violet-50 text-violet-700 ring-violet-600/20",
  doctor: "bg-teal-50 text-teal-700 ring-teal-600/20",
  patient: "bg-sky-50 text-sky-700 ring-sky-600/20",
  hospital: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const roleLabels: Record<Role, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  patient: "Patient",
  hospital: "Hospital admin",
};

const roleFilters: Array<{ value: "all" | Role; label: string }> = [
  { value: "all", label: "All roles" },
  { value: "admin", label: "Admins" },
  { value: "doctor", label: "Doctors" },
  { value: "patient", label: "Patients" },
  { value: "hospital", label: "Hospitals" },
];

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getInitials = (name: string) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "U";
};

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading users" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="h-20 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
    <div className="h-96 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
  </div>
);

const AdminUsersPage = () => {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE_URL}/admin/users`, {
          signal: controller.signal,
        });
        const result = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          data?: AdminUser[];
        } | null;

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Could not load users.");
        }

        setUsers(Array.isArray(result.data) ? result.data : []);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load users.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [refreshKey]);

  const updateRole = async (user: AdminUser, role: Role) => {
    if (user.role === role || updatingId) return;

    setUpdatingId(user._id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/users/${encodeURIComponent(user._id)}/role`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role,
            actorId: session?.user?.id ?? null,
            actorName: session?.user?.name ?? "Administrator",
            actorRole: session?.user?.role ?? "admin",
          }),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: AdminUser;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Could not update the role.");
      }

      setUsers((current) =>
        current.map((item) =>
          item._id === user._id ? { ...item, role } : item,
        ),
      );
      toast.success(
        result.message ||
          `${user.name || "User"} is now a ${roleLabels[role].toLowerCase()}.`,
      );
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the role.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = users.reduce<Record<"all" | Role, number>>(
    (accumulator, user) => {
      accumulator.all += 1;
      accumulator[user.role] += 1;
      return accumulator;
    },
    { all: 0, admin: 0, patient: 0, doctor: 0, hospital: 0 },
  );

  const term = search.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    if (roleFilter !== "all" && user.role !== roleFilter) return false;
    if (!term) return true;

    return `${user.name} ${user.email} ${user.patientId ?? ""}`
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
            User Management
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Search every account and change the role that controls which
            workspace a user can access.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-200/80 bg-white px-4 py-2.5 text-sm text-zinc-600 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <span className="font-semibold text-zinc-900">{users.length}</span>
          <span>Total users</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(["admin", "doctor", "patient", "hospital"] as const).map((role) => (
          <div
            className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            key={role}
          >
            <p className="text-xs text-zinc-500">{roleLabels[role]}s</p>
            <p className="mt-1 text-xl font-bold text-zinc-900">
              {counts[role]}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
          <label className="relative block">
            <span className="sr-only">Search users</span>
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
              placeholder="Search by name, email, or patient ID…"
              type="search"
              value={search}
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by role</span>
            <select
              className="h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              onChange={(event) =>
                setRoleFilter(event.target.value as "all" | Role)
              }
              value={roleFilter}
            >
              {roleFilters.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-700">No users found</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try a different search term or role filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-full divide-y divide-zinc-100">
              <thead className="bg-zinc-50/80">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Patient ID</th>
                  <th className="px-5 py-4">Verification</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {filteredUsers.map((user) => (
                  <tr
                    className="transition-colors hover:bg-zinc-50/60"
                    key={user._id}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8f5f1] text-sm font-semibold text-[#0d8a76] ring-1 ring-teal-100">
                          {getInitials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-900">
                            {user.name || "Unnamed user"}
                            {user._id === currentUserId ? (
                              <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                                You
                              </span>
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-zinc-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-zinc-600">
                      {user.patientId ? (
                        <span className="font-mono">{user.patientId}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                          user.emailVerified
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : "bg-amber-50 text-amber-700 ring-amber-600/20"
                        }`}
                      >
                        {user.emailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-zinc-600">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${roleStyles[user.role]}`}
                        >
                          {roleLabels[user.role]}
                        </span>
                        <select
                          aria-label={`Change role for ${user.name || user.email}`}
                          className="h-9 rounded-lg border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={
                            user._id === currentUserId ||
                            updatingId === user._id
                          }
                          onChange={(event) =>
                            updateRole(user, event.target.value as Role)
                          }
                          value={user.role}
                        >
                          <option value="patient">Patient</option>
                          <option value="doctor">Doctor</option>
                          <option value="hospital">Hospital admin</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-zinc-100 lg:hidden">
            {filteredUsers.map((user) => (
              <article className="p-4 sm:p-5" key={user._id}>
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e8f5f1] text-sm font-semibold text-[#0d8a76] ring-1 ring-teal-100">
                    {getInitials(user.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-900">
                        {user.name || "Unnamed user"}
                      </p>
                      {user._id === currentUserId ? (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                          You
                        </span>
                      ) : null}
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${roleStyles[user.role]}`}
                      >
                        {roleLabels[user.role]}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {user.patientId
                        ? `Patient ID: ${user.patientId}`
                        : `Joined ${formatDate(user.createdAt)}`}
                    </p>

                    <label className="mt-3 block">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                        Role
                      </span>
                      <select
                        className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={
                          user._id === currentUserId ||
                          updatingId === user._id
                        }
                        onChange={(event) =>
                          updateRole(user, event.target.value as Role)
                        }
                        value={user.role}
                      >
                        <option value="patient">Patient</option>
                        <option value="doctor">Doctor</option>
                        <option value="hospital">Hospital admin</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </label>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
