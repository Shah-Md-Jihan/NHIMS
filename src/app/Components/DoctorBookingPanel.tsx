"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { DoctorType } from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

interface DoctorBookingPanelProps {
  doctor: Pick<DoctorType, "_id" | "fullName" | "specialization">;
}

interface DateOption {
  value: string;
  label: string;
}

/* Every option in this list is a 30-minute consultation slot. */
const SLOT_GROUPS = [
  {
    label: "Morning",
    slots: [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "12:00",
      "12:30",
    ],
  },
  {
    label: "Afternoon",
    slots: ["14:00", "14:30", "15:00", "15:30", "16:00", "16:30"],
  },
] as const;

const formatTime = (value: string) => {
  const [hour, minute] = value.split(":");
  const hourNumber = Number(hour);
  const suffix = hourNumber >= 12 ? "PM" : "AM";

  return `${hourNumber % 12 || 12}:${minute} ${suffix}`;
};

const EMPTY_DATE_OPTIONS: DateOption[] = [];
let cachedDateOptions: DateOption[] | null = null;

/* Dates are created on the client only, so new Date() never runs in prerender. */
const buildDateOptions = (): DateOption[] => {
  const today = new Date();

  return Array.from({ length: 14 }, (_, index) => {
    const current = new Date(today);
    current.setDate(today.getDate() + index);

    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const day = String(current.getDate()).padStart(2, "0");
    const weekday = current.toLocaleDateString("en-US", { weekday: "short" });
    const monthLabel = current.toLocaleDateString("en-US", { month: "short" });

    return {
      value: `${year}-${month}-${day}`,
      label: `${weekday}, ${monthLabel} ${day}`,
    };
  });
};

const getDateOptions = () => {
  if (cachedDateOptions === null) {
    cachedDateOptions = buildDateOptions();
  }

  return cachedDateOptions;
};

const getServerDateOptions = () => EMPTY_DATE_OPTIONS;
const subscribeToDateOptions = () => () => {};

const ChevronDownIcon = ({ className }: { className?: string }) => (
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
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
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
    <rect height="17" rx="2" width="18" x="3" y="5" />
    <path d="M8 3v4M16 3v4M3 10h18" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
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
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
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
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </svg>
);

const DoctorBookingPanel = ({ doctor }: DoctorBookingPanelProps) => {
  const dateOptions = useSyncExternalStore(
    subscribeToDateOptions,
    getDateOptions,
    getServerDateOptions,
  );
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [patientPhone, setPatientPhone] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [gender, setGender] = useState("");
  const [notes, setNotes] = useState("");

  const selectedDate = date || dateOptions[0]?.value || "";
  const selectedDateLabel = dateOptions.find(
    (option) => option.value === selectedDate,
  )?.label;

  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const patientId = session?.user?.id;
  const role = session?.user?.role;

  const selectClassName =
    "h-11 w-full appearance-none rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10";

  // Only registered patients can book. The booking endpoint itself is
  // unauthenticated, so this gate is the UI contract for who may book.
  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-teal-100/80 bg-white p-6">
        <span className="loading loading-bars loading-lg text-teal-700" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-teal-100/80 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(13,138,118,0.45)] sm:p-6">
        <h2 className="text-base font-semibold text-zinc-900">
          Book an appointment
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          30-minute consultation · {doctor.specialization}
        </p>
        <div className="mt-5 rounded-xl border border-dashed border-teal-200 bg-[#f5fbf9] px-4 py-8 text-center">
          <p className="text-sm font-medium text-zinc-800">
            Sign in to book an appointment
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Create a free patient account or sign in to continue.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
              href={`/sign-in?redirect=${encodeURIComponent(pathname)}`}
            >
              Sign in
            </Link>
            <Link
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              href="/sign-up"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (role === "admin" || role === "hospital") {
    return (
      <div className="rounded-2xl border border-teal-100/80 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(13,138,118,0.45)] sm:p-6">
        <h2 className="text-base font-semibold text-zinc-900">
          Book an appointment
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          30-minute consultation · {doctor.specialization}
        </p>
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-6 text-center">
          <p className="text-sm font-medium text-amber-900">
            {role === "admin" ? "Administrator" : "Hospital"} accounts cannot
            book appointments
          </p>
          <p className="mt-1 text-xs text-amber-800">
            Sign in with a patient account to book a consultation.
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedDate || !time) {
      toast.error("Please select a date and a 30-minute time slot.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const patientInfo = Object.fromEntries(form.entries());

    const appointmentDateTime = new Date(`${selectedDate}T${time}:00`);

    const bookingData = {
      ...patientInfo,
      doctorId: doctor._id,
      patient: patientId,
      patientName: session?.user?.name || "",
      bookingDate: appointmentDateTime.toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/booking`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      if (res.ok) {
        const result = await res.json();
        toast.success("Appointment requested successfully!");

        // Open the appointment summary page with the saved booking.
        if (result.data?._id) {
          router.push(`/booking/${result.data._id}`);
        }
      } else {
        toast.error("Failed to request appointment.");
      }
    } catch (error) {
      console.error("Error submitting appointment:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <form
      className="rounded-2xl border border-teal-100/80 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(13,138,118,0.45)] sm:p-6"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="text-base font-semibold text-zinc-900">
          Book an appointment
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          30-minute consultation · {doctor.specialization}
        </p>
      </div>

      {/* Patient details box */}
      <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
        <div className="flex items-center gap-2">
          <UserIcon className="size-4 text-teal-700" />
          <h3 className="text-sm font-semibold text-zinc-900">
            Patient details
          </h3>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Add the person who will attend the appointment.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              className="block text-[13px] font-medium text-zinc-700"
              htmlFor="booking-patient-phone"
            >
              Phone number <span className="text-red-500">*</span>
            </label>
            <input
              className={`${selectClassName} pl-3.5`}
              id="booking-patient-phone"
              name="patientPhone"
              onChange={(event) => setPatientPhone(event.target.value)}
              placeholder="01XXX-XXXXXX"
              required
              type="tel"
              value={patientPhone}
            />
          </div>

          <div className="space-y-1.5">
            <label
              className="block text-[13px] font-medium text-zinc-700"
              htmlFor="booking-patient-age"
            >
              Age
            </label>
            <input
              className={`${selectClassName} pl-3.5`}
              id="booking-patient-age"
              min="0"
              name="patientAge"
              onChange={(event) => setPatientAge(event.target.value)}
              placeholder="Years"
              type="number"
              value={patientAge}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              className="block text-[13px] font-medium text-zinc-700"
              htmlFor="booking-patient-gender"
            >
              Gender
            </label>
            <select
              className={`${selectClassName} px-3.5`}
              id="booking-patient-gender"
              name="gender"
              onChange={(event) => setGender(event.target.value)}
              value={gender}
            >
              <option value="">Select gender</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              className="block text-[13px] font-medium text-zinc-700"
              htmlFor="booking-patient-notes"
            >
              Symptoms or notes
            </label>
            <textarea
              className={`${selectClassName} h-auto min-h-20 resize-y py-2.5 pl-3.5`}
              id="booking-patient-notes"
              name="notes"
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Briefly describe the health issue"
              rows={3}
              value={notes}
            />
          </div>
        </div>
      </div>

      {/* Date select */}
      <div className="mt-5">
        <label
          className="block text-[13px] font-medium text-zinc-700"
          htmlFor="booking-date"
        >
          Date
        </label>
        <div className="relative mt-2">
          <CalendarIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <select
            className={`${selectClassName} pl-10 pr-9`}
            id="booking-date"
            name="date"
            onChange={(event) => setDate(event.target.value)}
            required
            value={selectedDate}
          >
            {dateOptions.length === 0 ? (
              <option value="">Loading dates…</option>
            ) : (
              dateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            )}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        </div>
      </div>

      {/* Time select */}
      <div className="mt-4">
        <label
          className="block text-[13px] font-medium text-zinc-700"
          htmlFor="booking-time"
        >
          Time slot
        </label>
        <div className="relative mt-2">
          <ClockIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <select
            className={`${selectClassName} pl-10 pr-9`}
            id="booking-time"
            name="time"
            onChange={(event) => setTime(event.target.value)}
            required
            value={time}
          >
            <option value="">Select a time</option>
            {SLOT_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.slots.map((slot) => (
                  <option key={slot} value={slot}>
                    {formatTime(slot)} · 30 min
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        </div>
        <p className="mt-1.5 text-[11px] text-zinc-500">
          Each appointment is reserved for 30 minutes.
        </p>
      </div>

      {selectedDate && time ? (
        <p className="mt-4 rounded-lg bg-[#e8f5f1] px-3 py-2.5 text-xs font-medium text-teal-800">
          {selectedDateLabel} · {formatTime(time)} · 30 minutes with{" "}
          {doctor.fullName}
        </p>
      ) : null}

      <button
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        type="submit"
      >
        Book appointment
      </button>
    </form>
  );
};

export default DoctorBookingPanel;
