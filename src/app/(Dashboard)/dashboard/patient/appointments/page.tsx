"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PrescriptionType } from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BookingStatus = "pending" | "approved" | "rejected";
type ViewFilter = "upcoming" | "past" | "all";

interface BookingType {
  _id: string;
  bookingId?: string;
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
  medical?: {
    currentSituation?: string;
  };
}

interface DoctorSummary {
  _id: string;
  fullName?: string;
  specialization?: string;
  currentHospitalAffiliation?: string;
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

const getDateParts = (booking: BookingType) => {
  const key = getBookingDateKey(booking);
  const date = key ? new Date(`${key}T00:00:00`) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return { day: "—", month: "TBC", full: "Date to be confirmed" };
  }

  return {
    day: new Intl.DateTimeFormat("en-GB", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date),
    full: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date),
  };
};

const formatTime = (booking: BookingType) => {
  if (!booking.time) return "Time to be confirmed";

  const [hour, minute] = booking.time.split(":");
  const hourNumber = Number(hour);

  if (Number.isNaN(hourNumber)) return booking.time;

  return `${hourNumber % 12 || 12}:${minute} ${
    hourNumber >= 12 ? "PM" : "AM"
  }`;
};

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading appointments" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="h-14 animate-pulse rounded-xl bg-zinc-100" />
    <div className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div
          className="h-28 animate-pulse rounded-2xl border border-zinc-200/80 bg-white"
          key={item}
        />
      ))}
    </div>
  </div>
);

const AppointmentCard = ({
  booking,
  doctor,
  prescription,
}: {
  booking: BookingType;
  doctor?: DoctorSummary;
  prescription?: PrescriptionType;
}) => {
  const status = booking.status ?? "pending";
  const date = getDateParts(booking);

  return (
    <article className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#f2faf7] py-2 text-[#0d8a76] ring-1 ring-teal-100">
          <span className="text-xl font-bold leading-none">{date.day}</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
            {date.month}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-900">
              {doctor?.fullName || "Doctor"}
            </h2>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[status]}`}
            >
              {statusLabels[status]}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            {doctor?.specialization || "Consultation"}
            {doctor?.currentHospitalAffiliation
              ? ` · ${doctor.currentHospitalAffiliation}`
              : ""}
          </p>
          <p className="mt-2 text-sm font-medium text-zinc-700">
            {date.full} · {formatTime(booking)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            {booking.bookingId || `Booking ${booking._id.slice(-6)}`}
          </p>

          {booking.medical?.currentSituation ? (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">
              {booking.medical.currentSituation}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              href={`/booking/${booking._id}`}
            >
              View summary
            </Link>
            {prescription ? (
              <Link
                className="inline-flex h-8 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 px-3 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100"
                href="/dashboard/patient/prescriptions"
              >
                View prescription
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
};

const PatientAppointmentsPage = () => {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [doctors, setDoctors] = useState<Record<string, DoctorSummary>>({});
  const [prescriptions, setPrescriptions] = useState<PrescriptionType[]>([]);
  const [view, setView] = useState<ViewFilter>("upcoming");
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
        const [historyResponse, doctorsResponse, prescriptionsResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/patient-history/${encodeURIComponent(userId)}`, {
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/doctors?limit=50`, { signal: controller.signal }),
            fetch(
              `${API_BASE_URL}/prescriptions/patient/${encodeURIComponent(userId)}`,
              { signal: controller.signal },
            ),
          ]);

        const historyResult = (await historyResponse.json()) as {
          data?: BookingType[];
        };
        const doctorsResult = (await doctorsResponse.json()) as {
          data?: DoctorSummary[];
        };
        const prescriptionsResult = (await prescriptionsResponse.json()) as {
          data?: PrescriptionType[];
        };

        const doctorMap: Record<string, DoctorSummary> = {};
        (doctorsResult.data ?? []).forEach((doctor) => {
          doctorMap[doctor._id] = doctor;
        });

        setBookings(Array.isArray(historyResult.data) ? historyResult.data : []);
        setDoctors(doctorMap);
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
            : "Could not load your appointments.",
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
    .sort((first, second) =>
      (getBookingDateKey(first) || "9999-12-31").localeCompare(
        getBookingDateKey(second) || "9999-12-31",
      ),
    );
  const past = bookings
    .filter((booking) => {
      const key = getBookingDateKey(booking);
      return key && key < todayKey;
    })
    .sort((first, second) =>
      (getBookingDateKey(second) || "").localeCompare(
        getBookingDateKey(first) || "",
      ),
    );

  const visible =
    view === "upcoming" ? upcoming : view === "past" ? past : bookings;

  const prescriptionFor = (booking: BookingType) =>
    prescriptions.find((prescription) => prescription.bookingId === booking._id);

  const filters: Array<{ value: ViewFilter; label: string; count: number }> = [
    { value: "upcoming", label: "Upcoming", count: upcoming.length },
    { value: "past", label: "Past", count: past.length },
    { value: "all", label: "All", count: bookings.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Patient workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track upcoming consultations and revisit your past visits.
          </p>
        </div>
        <Link
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
          href="/doctors"
        >
          Book new appointment
        </Link>
      </div>

      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-zinc-200/80 bg-white p-1 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        {filters.map((filter) => (
          <button
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors ${
              view === filter.value
                ? "bg-[#0d8a76] text-white"
                : "text-zinc-600 hover:bg-zinc-50"
            }`}
            key={filter.value}
            onClick={() => setView(filter.value)}
            type="button"
          >
            {filter.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                view === filter.value
                  ? "bg-white/20 text-white"
                  : "bg-zinc-100 text-zinc-500"
              }`}
            >
              {filter.count}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-700">
            {view === "upcoming"
              ? "No upcoming appointments"
              : view === "past"
                ? "No past appointments"
                : "No appointments yet"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {view === "upcoming"
              ? "When you book a consultation it will appear here."
              : "Your appointment history will appear here."}
          </p>
          <Link
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
            href="/doctors"
          >
            Book an appointment
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((booking) => (
            <AppointmentCard
              booking={booking}
              doctor={doctors[booking.doctorId]}
              key={booking._id}
              prescription={prescriptionFor(booking)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientAppointmentsPage;
