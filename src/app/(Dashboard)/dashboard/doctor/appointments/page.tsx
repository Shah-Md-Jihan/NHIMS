"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { DoctorType } from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BookingStatus = "pending" | "approved" | "rejected";

interface BookingType {
  _id: string;
  doctorId: string;
  patient?: string;
  patientPhone?: string;
  patientAge?: string;
  gender?: string;
  notes?: string;
  date?: string;
  time?: string;
  bookingDate?: string;
  status?: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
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

const formatTime = (booking: BookingType) => {
  if (booking.time) {
    const [hour, minute] = booking.time.split(":");
    const hourNumber = Number(hour);

    if (!Number.isNaN(hourNumber)) {
      const suffix = hourNumber >= 12 ? "PM" : "AM";
      return `${hourNumber % 12 || 12}:${minute} ${suffix}`;
    }

    return booking.time;
  }

  if (booking.bookingDate) {
    const date = new Date(booking.bookingDate);
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
    }
  }

  return "—";
};

const getInitials = (name: string) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "P";
};

const capitalize = (value?: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "—";

const PageSkeleton = () => (
  <div className="flex min-h-64 items-center justify-center">
    <span className="loading loading-bars loading-xl" />
  </div>
);

const MyAppointment = () => {
  const { data: session, isPending } = useSession();
  const [doctor, setDoctor] = useState<DoctorType | null>(null);
  const [doctorLoading, setDoctorLoading] = useState(true);
  const [doctorError, setDoctorError] = useState("");
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [patientUsers, setPatientUsers] = useState<Record<string, PatientUser>>(
    {},
  );

  const userId = session?.user?.id;
  const doctorId = doctor?._id;

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const loadDoctor = async () => {
      setDoctorLoading(true);
      setDoctorError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/doctors/user/${encodeURIComponent(userId)}`,
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("Failed to load doctor profile");

        const result = (await response.json()) as {
          success: boolean;
          data: DoctorType | null;
        };

        if (!result.data) {
          setDoctor(null);
          setDoctorError("No doctor profile is linked to this account.");
          return;
        }

        setDoctor(result.data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setDoctorError("Could not load your doctor profile.");
      } finally {
        if (!controller.signal.aborted) setDoctorLoading(false);
      }
    };

    void loadDoctor();

    return () => controller.abort();
  }, [userId]);

  useEffect(() => {
    if (!doctorId) return;

    const controller = new AbortController();

    const loadAppointments = async () => {
      setBookingsLoading(true);
      setBookingsError("");

      try {
        const [bookingsResponse, patientsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/my-patients/${doctorId}`, {
            signal: controller.signal,
          }),
          fetch(`${API_BASE_URL}/patients`, { signal: controller.signal }),
        ]);

        if (!bookingsResponse.ok) {
          throw new Error("Failed to load appointments");
        }

        const bookingsResult = (await bookingsResponse.json()) as {
          success: boolean;
          data?: BookingType[];
        };

        setBookings(Array.isArray(bookingsResult.data) ? bookingsResult.data : []);

        if (patientsResponse.ok) {
          const patientsResult = (await patientsResponse.json()) as {
            success: boolean;
            data?: PatientUser[];
          };

          if (Array.isArray(patientsResult.data)) {
            setPatientUsers(
              Object.fromEntries(
                patientsResult.data.map((patient) => [patient._id, patient]),
              ),
            );
          }
        }
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setBookingsError("Could not load today's appointments. Please try again.");
      } finally {
        if (!controller.signal.aborted) setBookingsLoading(false);
      }
    };

    void loadAppointments();

    return () => controller.abort();
  }, [doctorId]);

  if (isPending) return <PageSkeleton />;

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-zinc-700">
          You need to sign in to view your appointments.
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

  if (doctorLoading) return <PageSkeleton />;

  if (doctorError || !doctor) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        {doctorError || "No doctor profile is linked to this account."}
      </div>
    );
  }

  const todayKey = toDateKey(new Date());
  const todayLabel = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const todayBookings = bookings
    .filter((booking) => getBookingDateKey(booking) === todayKey)
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));

  const pendingCount = todayBookings.filter(
    (booking) => (booking.status ?? "pending") === "pending",
  ).length;
  const approvedCount = todayBookings.filter(
    (booking) => booking.status === "approved",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Doctor workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Today&apos;s Appointments
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{todayLabel}</p>
        </div>

        <Link
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          href="/dashboard/doctor/my-patients"
        >
          View all patients
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-teal-600" />
            <p className="text-xs font-medium text-zinc-500">Today&apos;s patients</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {todayBookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-amber-500" />
            <p className="text-xs font-medium text-zinc-500">Waiting approval</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-600" />
            <p className="text-xs font-medium text-zinc-500">Approved</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">{approvedCount}</p>
        </div>
      </div>

      {bookingsLoading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white">
          <span className="loading loading-spinner loading-lg text-teal-700" />
        </div>
      ) : bookingsError ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          {bookingsError}
        </div>
      ) : todayBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-700">
            No patients are scheduled for today.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            New appointments for today will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {todayBookings.map((booking) => {
            const status = booking.status ?? "pending";
            const patient = booking.patient
              ? patientUsers[booking.patient]
              : undefined;
            const patientName =
              patient?.name || booking.patientPhone || "Patient";

            return (
              <article
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6"
                key={booking._id}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-center gap-3">
                    {patient?.image ? (
                      <Image
                        alt={patientName}
                        className="size-12 shrink-0 rounded-full object-cover ring-1 ring-teal-100"
                        height={48}
                        src={patient.image}
                        unoptimized
                        width={48}
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-100">
                        {getInitials(patientName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-zinc-900">
                        {patientName}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {patient?.email ||
                          booking.patientPhone ||
                          "No contact details"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-600/20">
                      <svg
                        aria-hidden="true"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      {formatTime(booking)}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
                    >
                      {statusLabels[status]}
                    </span>
                  </div>
                </div>

                <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-zinc-500">Phone</dt>
                    <dd className="mt-0.5 font-medium text-zinc-800">
                      {booking.patientPhone || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Age</dt>
                    <dd className="mt-0.5 font-medium text-zinc-800">
                      {booking.patientAge || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Gender</dt>
                    <dd className="mt-0.5 font-medium text-zinc-800">
                      {capitalize(booking.gender)}
                    </dd>
                  </div>
                  <div className="sm:col-span-3">
                    <dt className="text-xs text-zinc-500">Symptoms / notes</dt>
                    <dd className="mt-0.5 text-zinc-700">
                      {booking.notes || "—"}
                    </dd>
                  </div>
                </dl>

                {booking.patient ? (
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      className="inline-flex h-9 items-center justify-center rounded-lg bg-[#0d8a76] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#0a7362]"
                      href={`/dashboard/doctor/records?patient=${encodeURIComponent(
                        booking.patient,
                      )}`}
                    >
                      Open medical records
                    </Link>
                    <Link
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                      href={`/dashboard/doctor/my-patients`}
                    >
                      Manage patient
                    </Link>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppointment;
