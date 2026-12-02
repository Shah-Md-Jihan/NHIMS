"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type Status = "pending" | "approved" | "rejected";

interface BookingSummary {
  _id: string;
  bookingId?: string;
  patientName?: string;
  patientPhone?: string;
  doctorId?: string;
  status?: Status;
  bookingDate?: string;
  createdAt?: string;
}

interface DoctorApplication {
  _id: string;
  fullName?: string;
  specialization?: string;
  status?: Status;
  createAt?: string;
}

interface AuditLog {
  _id?: string;
  action: string;
  actorName?: string;
  details?: string;
  createdAt?: string;
}

interface AdminOverview {
  users: {
    total: number;
    admin: number;
    patient: number;
    doctor: number;
    hospital: number;
  };
  doctors: { total: number; pending: number; approved: number; rejected: number };
  hospitals: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  bookings: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  prescriptions: number;
  recentBookings: BookingSummary[];
  recentApplications: DoctorApplication[];
  recentLogs: AuditLog[];
}

const statusStyles: Record<Status, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

const statusLabels: Record<Status, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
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

const StatusBadge = ({ status }: { status: Status }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[status]}`}
  >
    {statusLabels[status]}
  </span>
);

const StatCard = ({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: number;
  hint: string;
  accent: string;
}) => (
  <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
    <div className="flex items-center gap-2">
      <span className={`size-2 rounded-full ${accent}`} />
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
        {label}
      </p>
    </div>
    <p className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
      {value}
    </p>
    <p className="mt-1 text-xs text-zinc-500">{hint}</p>
  </div>
);

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading admin overview" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          className="h-32 animate-pulse rounded-2xl border border-zinc-200/80 bg-white"
          key={item}
        />
      ))}
    </div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="h-80 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
      <div className="h-80 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
    </div>
  </div>
);

const quickActions = [
  {
    label: "Review doctors",
    description: "Approve or reject doctor applications.",
    href: "/dashboard/admin/doctors",
  },
  {
    label: "Hospital registrations",
    description: "Review hospital documents and approvals.",
    href: "/dashboard/admin/hospitals",
  },
  {
    label: "Manage users",
    description: "Search accounts and update roles.",
    href: "/dashboard/admin/users",
  },
  {
    label: "System settings",
    description: "Configure platform-wide preferences.",
    href: "/dashboard/admin/settings",
  },
];

const AdminDashboardPage = () => {
  const { data: session } = useSession();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE_URL}/admin/overview`, {
          signal: controller.signal,
        });
        const result = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          data?: AdminOverview;
        } | null;

        if (!response.ok || !result?.success || !result.data) {
          throw new Error(
            result?.message || "Could not load the admin overview.",
          );
        }

        setData(result.data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load the admin overview.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [refreshKey]);

  if (loading) return <PageSkeleton />;

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <p>{error || "Could not load the admin overview."}</p>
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

  const name = session?.user?.name?.trim() || "Administrator";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Welcome back, {name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            A live snapshot of users, providers, and appointments across NHIMS.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
            href="/dashboard/admin/doctors"
          >
            Review applications
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            href="/dashboard/admin/reports"
          >
            View reports
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          accent="bg-violet-600"
          hint={`${data.users.admin} administrators`}
          label="Registered users"
          value={data.users.total}
        />
        <StatCard
          accent="bg-teal-600"
          hint={`${data.doctors.pending} awaiting review`}
          label="Approved doctors"
          value={data.doctors.approved}
        />
        <StatCard
          accent="bg-rose-600"
          hint={`${data.hospitals.pending} awaiting review`}
          label="Approved hospitals"
          value={data.hospitals.approved}
        />
        <StatCard
          accent="bg-sky-600"
          hint={`${data.bookings.pending} pending approval`}
          label="Appointments"
          value={data.bookings.total}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Pending doctors</p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            {data.doctors.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Pending hospitals</p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            {data.hospitals.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Pending appointments</p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            {data.bookings.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Prescriptions issued</p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            {data.prescriptions}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Recent appointments
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                The latest booking requests from patients.
              </p>
            </div>
            <Link
              className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
              href="/dashboard/admin/reports"
            >
              View all
            </Link>
          </div>

          {data.recentBookings.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">
              No appointments have been booked yet.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {data.recentBookings.map((booking) => {
                const status = booking.status ?? "pending";

                return (
                  <li
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    key={booking._id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {booking.patientName ||
                          booking.patientPhone ||
                          "Patient"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {booking.bookingId || "Booking"}
                        {booking.bookingDate
                          ? ` · ${formatDateTime(booking.bookingDate)}`
                          : ""}
                      </p>
                    </div>
                    <StatusBadge status={status} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-zinc-900">
                Doctor applications
              </h2>
              <Link
                className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
                href="/dashboard/admin/doctors"
              >
                Open
              </Link>
            </div>

            {data.recentApplications.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-zinc-500">
                No applications yet.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {data.recentApplications.map((application) => (
                  <li className="px-5 py-3" key={application._id}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900">
                          {application.fullName || "Doctor"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">
                          {application.specialization || "General Medicine"}
                        </p>
                      </div>
                      <StatusBadge status={application.status ?? "pending"} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-zinc-900">
                Recent activity
              </h2>
              <Link
                className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
                href="/dashboard/admin/audit-logs"
              >
                Audit logs
              </Link>
            </div>

            {data.recentLogs.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-zinc-500">
                Activity will appear here as actions are performed.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {data.recentLogs.map((log, index) => (
                  <li className="px-5 py-3" key={log._id ?? index}>
                    <p className="text-xs font-medium text-zinc-800">
                      {log.details || log.action}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {log.actorName || "System"} ·{" "}
                      {formatDateTime(log.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-zinc-900">Quick actions</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              className="group rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:border-teal-300 hover:bg-[#f5fbf9]"
              href={action.href}
              key={action.href}
            >
              <p className="text-sm font-semibold text-zinc-900 group-hover:text-teal-800">
                {action.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
