import React, { Suspense } from "react";
import Link from "next/link";
import { DoctorType } from "@/app/Components/Type/type";
import PrintButton from "./PrintButton";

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
  status?: string;
  createdAt?: string;
}

const ArrowLeftIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const getBooking = async (id: string): Promise<BookingType | null> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/bookings/${id}`,
    { cache: "no-store" },
  );

  if (!res.ok) return null;

  const result = await res.json();
  return result.data ?? null;
};

const getDoctor = async (id: string): Promise<DoctorType | null> => {
  if (!id) return null;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/doctors/${id}`,
    { cache: "no-store" },
  );

  if (!res.ok) return null;

  const result = await res.json();
  return result.data ?? null;
};

// The booking form already saves "2026-12-05", so use it when it is there.
const formatDate = (booking: BookingType) => {
  if (booking.date) {
    const date = new Date(`${booking.date}T00:00:00`);

    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    }
  }

  if (!booking.bookingDate) return "Not provided";

  const date = new Date(booking.bookingDate);
  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
};

// "09:30" -> "9:30 AM", the same way the booking form shows a slot.
const formatTime = (booking: BookingType) => {
  if (!booking.time) return "Not provided";

  const [hour, minute] = booking.time.split(":");
  const hourNumber = Number(hour);

  return `${hourNumber % 12 || 12}:${minute} ${
    hourNumber >= 12 ? "PM" : "AM"
  }`;
};

const formatShortDate = (value?: string) => {
  if (!value) return "Not provided";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-4 border-b border-zinc-100 py-2.5 last:border-b-0">
    <p className="shrink-0 text-xs font-medium text-zinc-500">{label}</p>
    <p className="break-words text-right text-sm font-medium text-zinc-800">
      {value}
    </p>
  </div>
);

const SummaryCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-2xl border border-zinc-200/80 bg-white p-5">
    <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
    <div className="mt-1.5">{children}</div>
  </section>
);

const BookingSummaryFallback = () => (
  <div className="min-h-screen bg-white text-zinc-900">
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="h-[520px] animate-pulse rounded-2xl border border-zinc-200 bg-zinc-50" />
    </section>
  </div>
);

const BookingSummary = ({ params }: { params: Promise<{ id: string }> }) => (
  <Suspense fallback={<BookingSummaryFallback />}>
    <BookingSummaryContent params={params} />
  </Suspense>
);

const BookingSummaryContent = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;

  const booking = await getBooking(id);

  if (!booking) {
    return (
      <div className="min-h-screen bg-white text-zinc-900">
        <section className="mx-auto flex min-h-96 w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
          <h1 className="text-2xl font-bold text-zinc-900">
            Booking not found
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            This appointment summary is not available right now.
          </p>
          <Link
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
            href="/doctors"
          >
            Back to doctors
          </Link>
        </section>
      </div>
    );
  }

  const doctor = await getDoctor(booking.doctorId);

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="print-hidden mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 transition-colors hover:text-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
            href="/doctors"
          >
            <ArrowLeftIcon className="size-4" />
            Back to doctors
          </Link>
          <PrintButton />
        </div>

        <article className="rounded-2xl border border-teal-100/80 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(13,138,118,0.45)] sm:p-8">
          <div className="border-b border-zinc-100 pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-teal-700">
              Appointment summary
            </p>
            <h1 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-[30px]">
              {doctor?.fullName || "Doctor"}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              {doctor?.specialization || "Specialist"}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#e8f5f1] px-3 py-1.5 text-sm font-semibold tracking-wide text-[#0d8a76]">
                {booking.bookingId || "Not generated"}
              </span>
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${
                  statusStyles[booking.status || "pending"] ??
                  "bg-zinc-100 text-zinc-600"
                }`}
              >
                {booking.status || "pending"}
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <SummaryCard title="Appointment">
              <DetailRow label="Date" value={formatDate(booking)} />
              <DetailRow label="Time slot" value={formatTime(booking)} />
              <DetailRow
                label="Hospital"
                value={doctor?.currentHospitalAffiliation || "Not provided"}
              />
              <DetailRow
                label="Booked on"
                value={formatShortDate(booking.createdAt)}
              />
            </SummaryCard>

            <SummaryCard title="Doctor">
              <DetailRow label="Name" value={doctor?.fullName || "Not provided"} />
              <DetailRow
                label="Specialization"
                value={doctor?.specialization || "Not provided"}
              />
              <DetailRow
                label="BMDC registration"
                value={doctor?.bmdcRegistrationNumber || "Not provided"}
              />
              <DetailRow
                label="Doctor ID"
                value={doctor?.doctorId || "Not provided"}
              />
            </SummaryCard>

            <div className="sm:col-span-2">
              <SummaryCard title="Patient">
                <div className="grid gap-x-6 sm:grid-cols-2">
                  <DetailRow
                    label="Name"
                    value={booking.patientName || "Patient"}
                  />
                  <DetailRow
                    label="Patient ID"
                    value={booking.patient || "Not provided"}
                  />
                  <DetailRow
                    label="Phone"
                    value={booking.patientPhone || "Not provided"}
                  />
                  <DetailRow
                    label="Age"
                    value={booking.patientAge || "Not provided"}
                  />
                  <DetailRow
                    label="Gender"
                    value={booking.gender || "Not provided"}
                  />
                  <DetailRow
                    label="Problem"
                    value={booking.notes || "Not provided"}
                  />
                </div>
              </SummaryCard>
            </div>
          </div>

          <p className="mt-5 rounded-xl bg-zinc-50 px-4 py-3 text-xs leading-relaxed text-zinc-500">
            Please show this booking id at the hospital reception. The
            appointment is confirmed once the doctor approves the request.
          </p>
        </article>

        <p className="print-hidden mt-3 text-center text-xs text-zinc-500">
          Choose &ldquo;Save as PDF&rdquo; in the print dialog to keep a copy of
          this summary.
        </p>
      </section>
    </div>
  );
};

export default BookingSummary;
