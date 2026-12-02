"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PrescriptionType } from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BookingStatus = "pending" | "approved" | "rejected";

interface BookingType {
  _id: string;
  doctorId: string;
  patient?: string;
  patientName?: string;
  patientPhone?: string;
  date?: string;
  time?: string;
  bookingDate?: string;
  status?: BookingStatus;
  createdAt?: string;
  medical?: {
    currentSituation?: string;
    tests?: Array<{ name?: string; reportUrl?: string }>;
  };
}

interface DoctorSummary {
  _id: string;
  fullName?: string;
  specialization?: string;
  currentHospitalAffiliation?: string;
}

interface PatientRecord {
  tests?: Array<{ _id?: string; name?: string; result?: string; reportUrl?: string }>;
  notes?: Array<{ _id?: string; text?: string; doctorName?: string }>;
}

const statusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

const statusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

const getBookingDateKey = (booking: BookingType) => {
  if (booking.date) return booking.date;

  if (booking.bookingDate) {
    const date = new Date(booking.bookingDate);
    if (!Number.isNaN(date.getTime())) return toDateKey(date);
  }

  return "";
};

const formatAppointment = (booking: BookingType) => {
  const key = getBookingDateKey(booking);
  const date = key ? new Date(`${key}T00:00:00`) : null;
  const dateLabel =
    date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(date)
      : "Date to be confirmed";

  const timeLabel = booking.time
    ? (() => {
        const [hour, minute] = booking.time.split(":");
        const hourNumber = Number(hour);

        if (Number.isNaN(hourNumber)) return booking.time;

        return `${hourNumber % 12 || 12}:${minute} ${
          hourNumber >= 12 ? "PM" : "AM"
        }`;
      })()
    : "Time to be confirmed";

  return `${dateLabel} · ${timeLabel}`;
};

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

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading patient overview" className="space-y-6">
    <div className="h-20 animate-pulse rounded-xl bg-zinc-100" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          className="h-28 animate-pulse rounded-2xl border border-zinc-200/80 bg-white"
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

const PatientDashboardPage = () => {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionType[]>([]);
  const [record, setRecord] = useState<PatientRecord | null>(null);
  const [doctors, setDoctors] = useState<Record<string, DoctorSummary>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [historyResponse, prescriptionsResponse, recordsResponse, doctorsResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/patient-history/${encodeURIComponent(userId)}`, {
              signal: controller.signal,
            }),
            fetch(
              `${API_BASE_URL}/prescriptions/patient/${encodeURIComponent(userId)}`,
              { signal: controller.signal },
            ),
            fetch(`${API_BASE_URL}/patient-records/${encodeURIComponent(userId)}`, {
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/doctors?limit=50`, { signal: controller.signal }),
          ]);

        const historyResult = (await historyResponse.json()) as {
          data?: BookingType[];
        };
        const prescriptionsResult = (await prescriptionsResponse.json()) as {
          data?: PrescriptionType[];
        };
        const recordsResult = (await recordsResponse.json()) as {
          data?: PatientRecord | null;
        };
        const doctorsResult = (await doctorsResponse.json()) as {
          data?: DoctorSummary[];
        };

        const doctorMap: Record<string, DoctorSummary> = {};
        (doctorsResult.data ?? []).forEach((doctor) => {
          doctorMap[doctor._id] = doctor;
        });

        setBookings(Array.isArray(historyResult.data) ? historyResult.data : []);
        setPrescriptions(
          Array.isArray(prescriptionsResult.data)
            ? prescriptionsResult.data
            : [],
        );
        setRecord(recordsResult.data ?? null);
        setDoctors(doctorMap);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your health summary.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [userId, refreshKey]);

  if (isPending || (userId && loading)) {
    return <PageSkeleton />;
  }

  if (!userId) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-zinc-700">
          You need to sign in to view your health dashboard.
        </p>
        <Link
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
          href="/sign-in"
        >
          Sign in
        </Link>
      </div>
    );
  }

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

  const todayKey = toDateKey(new Date());
  const upcoming = bookings
    .filter((booking) => {
      if ((booking.status ?? "pending") === "rejected") return false;
      const key = getBookingDateKey(booking);
      return !key || key >= todayKey;
    })
    .sort((first, second) => {
      const firstKey = getBookingDateKey(first) || "9999-12-31";
      const secondKey = getBookingDateKey(second) || "9999-12-31";
      return firstKey.localeCompare(secondKey);
    });

  const nextAppointment = upcoming[0] ?? null;
  const doctorFor = (booking: BookingType) => doctors[booking.doctorId];
  const recordCount =
    (record?.tests?.length ?? 0) + (record?.notes?.length ?? 0);
  const name = session?.user?.name?.trim() || "there";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Patient workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Hello, {name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Your appointments, prescriptions, and medical records in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
            href="/dashboard/patient/appointments"
          >
            My appointments
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            href="/dashboard/patient/prescriptions"
          >
            Prescriptions
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          accent="bg-sky-600"
          hint="All appointment requests"
          label="Total appointments"
          value={bookings.length}
        />
        <StatCard
          accent="bg-amber-500"
          hint="Awaiting or confirmed"
          label="Upcoming visits"
          value={upcoming.length}
        />
        <StatCard
          accent="bg-teal-600"
          hint="Issued by your doctors"
          label="E-Prescriptions"
          value={prescriptions.length}
        />
        <StatCard
          accent="bg-violet-600"
          hint="Tests and shared notes"
          label="Medical records"
          value={recordCount}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Next appointment
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Your closest upcoming consultation.
                </p>
              </div>
              <Link
                className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
                href="/dashboard/patient/appointments"
              >
                View all
              </Link>
            </div>

            {nextAppointment ? (
              <div className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-base font-semibold text-zinc-900">
                      {doctorFor(nextAppointment)?.fullName ||
                        nextAppointment.patientName ||
                        "Your doctor"}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {doctorFor(nextAppointment)?.specialization ||
                        "Consultation"}
                      {doctorFor(nextAppointment)?.currentHospitalAffiliation
                        ? ` · ${doctorFor(nextAppointment)?.currentHospitalAffiliation}`
                        : ""}
                    </p>
                    <p className="mt-3 text-sm font-medium text-zinc-700">
                      {formatAppointment(nextAppointment)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                        statusStyles[nextAppointment.status ?? "pending"]
                      }`}
                    >
                      {statusLabels[nextAppointment.status ?? "pending"]}
                    </span>
                    <Link
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                      href={`/booking/${nextAppointment._id}`}
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-zinc-700">
                  No upcoming appointment
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Book a consultation from the doctor directory when you need
                  one.
                </p>
                <Link
                  className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
                  href="/doctors"
                >
                  Book an appointment
                </Link>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-zinc-900">
                Recent prescriptions
              </h2>
              <Link
                className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
                href="/dashboard/patient/prescriptions"
              >
                Open all
              </Link>
            </div>

            {prescriptions.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-zinc-500">
                No prescriptions have been issued yet.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {prescriptions.slice(0, 4).map((prescription) => (
                  <li
                    className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    key={prescription._id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {prescription.diagnosis || "General consultation"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {prescription.doctorName || "Doctor"} ·{" "}
                        {formatDate(prescription.createdAt)}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      {prescription.medicines?.length ?? 0} medicine
                      {(prescription.medicines?.length ?? 0) === 1 ? "" : "s"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-zinc-900">
              Quick actions
            </h2>
            <div className="mt-3 grid gap-2">
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/patient/appointments"
              >
                My appointments
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/patient/records"
              >
                Medical records
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/patient/prescriptions"
              >
                E-Prescriptions
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/patient/profile"
              >
                My profile
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-zinc-900">
              Health snapshot
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Patient ID</dt>
                <dd className="font-mono text-xs font-medium text-zinc-800">
                  {session?.user?.patientId ?? "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Visits recorded</dt>
                <dd className="font-medium text-zinc-900">{bookings.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Tests on file</dt>
                <dd className="font-medium text-zinc-900">
                  {record?.tests?.length ?? 0}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Shared notes</dt>
                <dd className="font-medium text-zinc-900">
                  {record?.notes?.length ?? 0}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboardPage;
