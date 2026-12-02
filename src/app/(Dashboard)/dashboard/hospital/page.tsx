"use client";

import Link from "next/link";

import { HospitalState, HospitalPageSkeleton } from "@/app/Components/Hospital/HospitalState";
import { useHospitalWorkspace } from "@/app/Components/Hospital/useHospitalWorkspace";
import {
  bookingDateLabel,
  formatDate,
  statusLabels,
  statusStyles,
} from "@/app/Components/Hospital/workspace";

const statCards = [
  { key: "doctors", label: "Doctors", hint: "Affiliated specialists" },
  { key: "patients", label: "Patients", hint: "Seen at this hospital" },
  { key: "bookings", label: "Bookings", hint: "All appointment requests" },
  { key: "pending", label: "Pending", hint: "Waiting for confirmation" },
] as const;

const HospitalOverviewPage = () => {
  const { session, isPending, data, loading, error, refresh } =
    useHospitalWorkspace();

  if (isPending || loading) {
    return <HospitalPageSkeleton />;
  }

  if (error || !data) {
    return (
      <HospitalState
        error={error}
        isPending={false}
        onRetry={refresh}
        signedIn={Boolean(session?.user)}
      />
    );
  }

  const { hospital, doctors, patients, bookings } = data;
  const pendingBookings = bookings.filter(
    (booking) => (booking.status ?? "pending") === "pending",
  );
  const recentBookings = bookings.slice(0, 5);
  const counts = {
    doctors: doctors.length,
    patients: patients.length,
    bookings: bookings.length,
    pending: pendingBookings.length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Hospital workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {hospital.hospitalName || "Hospital Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {hospital.hospitalType || "Hospital"}
            {hospital.district ? ` · ${hospital.district}` : ""}
            {hospital.hospitalId ? ` · ID ${hospital.hospitalId}` : ""}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {hospital.status === "approved" ? "Approved hospital" : "Hospital"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            key={card.key}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
              {counts[card.key]}
            </p>
            <p className="mt-1 text-xs text-zinc-500">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Recent bookings
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                New patient appointment requests.
              </p>
            </div>
            <Link
              className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
              href="/dashboard/hospital/patients"
            >
              View all
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-zinc-500">
              No bookings have been made with this hospital yet.
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {recentBookings.map((booking) => {
                const status = booking.status ?? "pending";
                const doctor = doctors.find(
                  (item) => item._id === booking.doctorId,
                );

                return (
                  <li
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    key={booking._id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {booking.patientName || booking.patientPhone || "Patient"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {doctor?.fullName || "Doctor"}
                        {booking.bookingId ? ` · ${booking.bookingId}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <span className="text-xs text-zinc-500">
                        {bookingDateLabel(booking)}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[status]}`}
                      >
                        {statusLabels[status] ?? status}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-zinc-900">
              Hospital details
            </h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Registration</dt>
                <dd className="text-right font-medium text-zinc-800">
                  {hospital.hospitalRegistrationNumber || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Phone</dt>
                <dd className="text-right font-medium text-zinc-800">
                  {hospital.officialContactNumber || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Email</dt>
                <dd className="break-all text-right font-medium text-zinc-800">
                  {hospital.officialEmail || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Approved</dt>
                <dd className="text-right font-medium text-zinc-800">
                  {formatDate(hospital.reviewedAt || hospital.createdAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-zinc-900">Quick actions</h2>
            <div className="mt-3 grid gap-2">
              <Link
                className="rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/hospital/doctors"
              >
                Manage doctors
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/hospital/patients"
              >
                Patients &amp; bookings
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/hospital/profile"
              >
                Hospital profile
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default HospitalOverviewPage;
