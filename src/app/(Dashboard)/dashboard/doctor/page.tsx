"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { DoctorType, PrescriptionType } from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BookingStatus = "pending" | "approved" | "rejected";

interface BookingType {
  _id: string;
  doctorId: string;
  patient?: string;
  patientName?: string;
  patientPhone?: string;
  patientAge?: string;
  gender?: string;
  notes?: string;
  date?: string;
  time?: string;
  bookingDate?: string;
  status?: BookingStatus;
  createdAt?: string;
}

interface PatientUser {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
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

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading doctor overview" className="space-y-6">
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

const DoctorDashboardPage = () => {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  const [doctor, setDoctor] = useState<DoctorType | null>(null);
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [patients, setPatients] = useState<Record<string, PatientUser>>({});
  const [prescriptions, setPrescriptions] = useState<PrescriptionType[]>([]);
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
        const doctorResponse = await fetch(
          `${API_BASE_URL}/doctors/user/${encodeURIComponent(userId)}`,
          { signal: controller.signal },
        );
        const doctorResult = (await doctorResponse.json()) as {
          success?: boolean;
          data?: DoctorType | null;
        };

        if (!doctorResult.data) {
          throw new Error("No doctor profile is linked to this account.");
        }

        const currentDoctor = doctorResult.data;
        setDoctor(currentDoctor);

        const [bookingsResponse, patientsResponse, prescriptionsResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/my-patients/${currentDoctor._id}`, {
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/patients`, { signal: controller.signal }),
            fetch(`${API_BASE_URL}/prescriptions/doctor/${currentDoctor._id}`, {
              signal: controller.signal,
            }),
          ]);

        const bookingsResult = (await bookingsResponse.json()) as {
          data?: BookingType[];
        };
        const patientsResult = (await patientsResponse.json()) as {
          data?: PatientUser[];
        };
        const prescriptionsResult = (await prescriptionsResponse.json()) as {
          data?: PrescriptionType[];
        };

        const patientMap: Record<string, PatientUser> = {};
        (patientsResult.data ?? []).forEach((patient) => {
          patientMap[patient._id] = patient;
        });

        setBookings(Array.isArray(bookingsResult.data) ? bookingsResult.data : []);
        setPatients(patientMap);
        setPrescriptions(
          Array.isArray(prescriptionsResult.data)
            ? prescriptionsResult.data
            : [],
        );
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your dashboard.",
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
          You need to sign in with a doctor account to view this dashboard.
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

  if (error || !doctor) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <p>{error || "Could not load your doctor profile."}</p>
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
  const todayBookings = bookings.filter(
    (booking) => getBookingDateKey(booking) === todayKey,
  );
  const pendingBookings = bookings.filter(
    (booking) => (booking.status ?? "pending") === "pending",
  );
  const uniquePatients = new Set(
    bookings.map((booking) => booking.patient).filter(Boolean),
  );

  const patientName = (booking: BookingType) => {
    const user = booking.patient ? patients[booking.patient] : undefined;

    return (
      user?.name ||
      booking.patientName ||
      booking.patientPhone ||
      "Patient"
    );
  };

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
    })
    .slice(0, 5);

  const name = doctor.fullName || session?.user?.name || "Doctor";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Doctor workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Welcome back, {name.replace(/^dr\.?\s+/i, "").split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {doctor.specialization || "General Medicine"}
            {doctor.currentHospitalAffiliation
              ? ` · ${doctor.currentHospitalAffiliation}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
            href="/dashboard/doctor/appointments"
          >
            View appointments
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
            href="/dashboard/doctor/prescriptions"
          >
            Write prescription
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          accent="bg-sky-600"
          hint="Scheduled for today"
          label="Today's appointments"
          value={todayBookings.length}
        />
        <StatCard
          accent="bg-amber-500"
          hint="Waiting for your review"
          label="Pending requests"
          value={pendingBookings.length}
        />
        <StatCard
          accent="bg-teal-600"
          hint="Patients you have seen"
          label="Total patients"
          value={uniquePatients.size}
        />
        <StatCard
          accent="bg-violet-600"
          hint="Prescriptions written"
          label="E-Prescriptions"
          value={prescriptions.length}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Upcoming appointments
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Your next confirmed and pending consultations.
              </p>
            </div>
            <Link
              className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
              href="/dashboard/doctor/appointments"
            >
              View all
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">
              No upcoming appointments. New booking requests will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {upcoming.map((booking) => {
                const status = booking.status ?? "pending";

                return (
                  <li className="px-5 py-4" key={booking._id}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8f5f1] text-sm font-semibold text-[#0d8a76] ring-1 ring-teal-100">
                          {patientName(booking)
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0]?.toUpperCase() ?? "")
                            .join("") || "P"}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-900">
                            {patientName(booking)}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-zinc-500">
                            {formatAppointment(booking)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:shrink-0">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[status]}`}
                        >
                          {statusLabels[status]}
                        </span>
                        <Link
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                          href={`/booking/${booking._id}`}
                        >
                          Open
                        </Link>
                      </div>
                    </div>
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
                Pending requests
              </h2>
              <Link
                className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
                href="/dashboard/doctor/appointments"
              >
                Review
              </Link>
            </div>

            {pendingBookings.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-zinc-500">
                Nothing is waiting for approval.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {pendingBookings.slice(0, 5).map((booking) => (
                  <li className="px-5 py-3" key={booking._id}>
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {patientName(booking)}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {formatAppointment(booking)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <h2 className="text-sm font-semibold text-zinc-900">
              Quick actions
            </h2>
            <div className="mt-3 grid gap-2">
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/doctor/my-patients"
              >
                My patients
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/doctor/records"
              >
                Medical records
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/doctor/prescriptions"
              >
                E-Prescriptions
              </Link>
              <Link
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                href="/dashboard/doctor/profile"
              >
                My profile
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboardPage;
