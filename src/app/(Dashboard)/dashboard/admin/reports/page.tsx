"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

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
}

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading reports" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          className="h-28 animate-pulse rounded-2xl border border-zinc-200/80 bg-white"
          key={item}
        />
      ))}
    </div>
    <div className="h-80 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
  </div>
);

const Bar = ({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) => {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-zinc-700">{label}</span>
        <span className="text-zinc-500">
          {value} · {percent}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

const AdminReportsPage = () => {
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
          throw new Error(result?.message || "Could not load reports.");
        }

        setData(result.data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load reports.",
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
        <p>{error || "Could not load reports."}</p>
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
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Appointment, provider, and account totals across the platform.
          </p>
        </div>
        <button
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          onClick={() => setRefreshKey((current) => current + 1)}
          type="button"
        >
          Refresh data
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Appointments
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {data.bookings.total}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {data.bookings.pending} pending
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Approved
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {data.bookings.approved}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {data.bookings.rejected} rejected
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Providers
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {data.doctors.approved}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {data.doctors.pending} doctor applications pending
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Prescriptions
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {data.prescriptions}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Issued by doctors</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
          <h2 className="text-sm font-semibold text-zinc-900">
            Accounts by role
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {data.users.total} registered accounts.
          </p>
          <div className="mt-5 space-y-4">
            <Bar
              color="bg-teal-600"
              label="Doctors"
              total={data.users.total}
              value={data.users.doctor}
            />
            <Bar
              color="bg-sky-600"
              label="Patients"
              total={data.users.total}
              value={data.users.patient}
            />
            <Bar
              color="bg-rose-600"
              label="Hospital admins"
              total={data.users.total}
              value={data.users.hospital}
            />
            <Bar
              color="bg-violet-600"
              label="Administrators"
              total={data.users.total}
              value={data.users.admin}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
          <h2 className="text-sm font-semibold text-zinc-900">
            Appointment status
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {data.bookings.total} appointment requests.
          </p>
          <div className="mt-5 space-y-4">
            <Bar
              color="bg-amber-500"
              label="Pending"
              total={data.bookings.total}
              value={data.bookings.pending}
            />
            <Bar
              color="bg-emerald-600"
              label="Approved"
              total={data.bookings.total}
              value={data.bookings.approved}
            />
            <Bar
              color="bg-red-500"
              label="Rejected"
              total={data.bookings.total}
              value={data.bookings.rejected}
            />
          </div>

          <div className="mt-6 rounded-xl bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
            <p>
              <span className="font-semibold text-zinc-900">
                {data.hospitals.approved}
              </span>{" "}
              approved hospitals ·{" "}
              <span className="font-semibold text-zinc-900">
                {data.hospitals.pending}
              </span>{" "}
              pending registrations
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
        <h2 className="text-sm font-semibold text-zinc-900">
          Provider review pipeline
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 px-4 py-3">
            <p className="text-xs text-zinc-500">Doctor applications</p>
            <p className="mt-1 text-xl font-bold text-zinc-900">
              {data.doctors.total}
            </p>
            <Link
              className="mt-2 inline-block text-xs font-medium text-teal-700 hover:text-[#0a7362]"
              href="/dashboard/admin/doctors"
            >
              Review doctors
            </Link>
          </div>
          <div className="rounded-xl border border-zinc-200 px-4 py-3">
            <p className="text-xs text-zinc-500">Hospital registrations</p>
            <p className="mt-1 text-xl font-bold text-zinc-900">
              {data.hospitals.total}
            </p>
            <Link
              className="mt-2 inline-block text-xs font-medium text-teal-700 hover:text-[#0a7362]"
              href="/dashboard/admin/hospitals"
            >
              Review hospitals
            </Link>
          </div>
          <div className="rounded-xl border border-zinc-200 px-4 py-3">
            <p className="text-xs text-zinc-500">Registered users</p>
            <p className="mt-1 text-xl font-bold text-zinc-900">
              {data.users.total}
            </p>
            <Link
              className="mt-2 inline-block text-xs font-medium text-teal-700 hover:text-[#0a7362]"
              href="/dashboard/admin/users"
            >
              Manage users
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminReportsPage;
