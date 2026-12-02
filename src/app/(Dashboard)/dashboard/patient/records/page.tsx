"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ReportLink } from "@/app/Components/Reports/ReportLink";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BookingStatus = "pending" | "approved" | "rejected";

interface MedicalTest {
  _id?: string;
  name: string;
  result?: string;
  reportUrl?: string;
  doctorName?: string;
  createdAt?: string;
}

interface MedicalField {
  _id?: string;
  label: string;
  value?: string;
  doctorName?: string;
  createdAt?: string;
}

interface BookingMedical {
  currentSituation?: string;
  tests?: MedicalTest[];
  customFields?: MedicalField[];
  updatedAt?: string;
}

interface BookingType {
  _id: string;
  bookingId?: string;
  doctorId: string;
  status?: BookingStatus;
  date?: string;
  time?: string;
  bookingDate?: string;
  createdAt?: string;
  medical?: BookingMedical;
}

interface DoctorSummary {
  _id: string;
  fullName?: string;
  specialization?: string;
}

interface SharedRecord {
  tests?: MedicalTest[];
  notes?: Array<{
    _id?: string;
    text?: string;
    doctorName?: string;
    createdAt?: string;
  }>;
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
  <div aria-busy="true" aria-label="Loading medical records" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="grid gap-4 sm:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          className="h-24 animate-pulse rounded-2xl border border-zinc-200/80 bg-white"
          key={item}
        />
      ))}
    </div>
    <div className="h-80 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
  </div>
);

const PatientRecordsPage = () => {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [record, setRecord] = useState<SharedRecord | null>(null);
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
        const [historyResponse, recordsResponse, doctorsResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/patient-history/${encodeURIComponent(userId)}`, {
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/patient-records/${encodeURIComponent(userId)}`, {
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/doctors?limit=50`, { signal: controller.signal }),
          ]);

        const historyResult = (await historyResponse.json()) as {
          data?: BookingType[];
        };
        const recordsResult = (await recordsResponse.json()) as {
          data?: SharedRecord | null;
        };
        const doctorsResult = (await doctorsResponse.json()) as {
          data?: DoctorSummary[];
        };

        const doctorMap: Record<string, DoctorSummary> = {};
        (doctorsResult.data ?? []).forEach((doctor) => {
          doctorMap[doctor._id] = doctor;
        });

        setBookings(Array.isArray(historyResult.data) ? historyResult.data : []);
        setRecord(recordsResult.data ?? null);
        setDoctors(doctorMap);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your medical records.",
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
          You need to sign in to view your medical records.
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

  const visitBookings = bookings
    .filter((booking) => {
      const medical = booking.medical;
      return Boolean(
        medical?.currentSituation ||
          (medical?.tests?.length ?? 0) > 0 ||
          (medical?.customFields?.length ?? 0) > 0,
      );
    })
    .sort((first, second) =>
      (getBookingDateKey(second) || second.createdAt || "").localeCompare(
        getBookingDateKey(first) || first.createdAt || "",
      ),
    );

  const sharedTests = record?.tests ?? [];
  const sharedNotes = record?.notes ?? [];
  const visitTests = visitBookings.reduce(
    (total, booking) => total + (booking.medical?.tests?.length ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Patient workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Medical Records
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Shared test results, doctor notes, and the medical history recorded
          during your visits.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Recorded visits</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {visitBookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Tests on file</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {sharedTests.length + visitTests}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-xs text-zinc-500">Shared notes</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900">
            {sharedNotes.length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
          <h2 className="text-sm font-semibold text-zinc-900">
            Shared health record
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Tests and notes that any of your doctors can add to your record.
          </p>
        </div>

        {sharedTests.length === 0 && sharedNotes.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-zinc-500">
            Your doctors have not added any shared tests or notes yet.
          </p>
        ) : (
          <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                Tests
              </h3>
              {sharedTests.length === 0 ? (
                <p className="mt-2 text-sm text-zinc-500">No tests recorded.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {sharedTests.map((test, index) => (
                    <li
                      className="rounded-xl border border-zinc-200 px-4 py-3"
                      key={test._id ?? `${test.name}-${index}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-medium text-zinc-900">
                          {test.name}
                        </p>
                        {test.createdAt ? (
                          <span className="text-[11px] text-zinc-400">
                            {formatDate(test.createdAt)}
                          </span>
                        ) : null}
                      </div>
                      {test.result ? (
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                          {test.result}
                        </p>
                      ) : null}
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        {test.reportUrl ? (
                          <ReportLink url={test.reportUrl} />
                        ) : null}
                        {test.doctorName ? (
                          <span className="text-[11px] text-zinc-400">
                            Added by {test.doctorName}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                Notes
              </h3>
              {sharedNotes.length === 0 ? (
                <p className="mt-2 text-sm text-zinc-500">No notes recorded.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {sharedNotes.map((note, index) => (
                    <li
                      className="rounded-xl border border-zinc-200 px-4 py-3"
                      key={note._id ?? `${note.text}-${index}`}
                    >
                      <p className="text-sm leading-relaxed text-zinc-700">
                        {note.text}
                      </p>
                      <p className="mt-2 text-[11px] text-zinc-400">
                        {note.doctorName ? `${note.doctorName} · ` : ""}
                        {formatDate(note.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-zinc-900">
            Visit history
          </h2>
          <span className="text-xs text-zinc-400">
            {visitBookings.length} record{visitBookings.length === 1 ? "" : "s"}
          </span>
        </div>

        {visitBookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-700">
              No medical history yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Notes and test results from your consultations will appear here.
            </p>
          </div>
        ) : (
          visitBookings.map((booking) => {
            const status = booking.status ?? "pending";
            const doctor = doctors[booking.doctorId];
            const medical = booking.medical;

            return (
              <article
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                key={booking._id}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-zinc-900">
                        {doctor?.fullName || "Consultation"}
                      </h3>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[status]}`}
                      >
                        {statusLabels[status]}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {doctor?.specialization || "General consultation"} ·{" "}
                      {getBookingDateKey(booking)
                        ? formatDate(`${getBookingDateKey(booking)}T00:00:00`)
                        : formatDate(booking.createdAt)}
                    </p>
                  </div>
                  <Link
                    className="text-xs font-medium text-teal-700 hover:text-[#0a7362]"
                    href={`/booking/${booking._id}`}
                  >
                    Open summary
                  </Link>
                </div>

                {medical?.currentSituation ? (
                  <div className="mt-4 rounded-xl bg-zinc-50 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                      Current situation
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-700">
                      {medical.currentSituation}
                    </p>
                  </div>
                ) : null}

                {(medical?.tests?.length ?? 0) > 0 ? (
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                      Tests
                    </p>
                    <ul className="mt-2 space-y-2">
                      {medical?.tests?.map((test, index) => (
                        <li
                          className="rounded-xl border border-zinc-200 px-4 py-2.5"
                          key={test._id ?? `${test.name}-${index}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-medium text-zinc-900">
                              {test.name}
                            </p>
                            {test.reportUrl ? (
                              <ReportLink url={test.reportUrl} />
                            ) : null}
                          </div>
                          {test.result ? (
                            <p className="mt-1 text-xs text-zinc-600">
                              {test.result}
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {(medical?.customFields?.length ?? 0) > 0 ? (
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                      Additional information
                    </p>
                    <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                      {medical?.customFields?.map((field, index) => (
                        <div
                          className="rounded-xl border border-zinc-200 px-4 py-2.5"
                          key={field._id ?? `${field.label}-${index}`}
                        >
                          <dt className="text-[11px] text-zinc-400">
                            {field.label}
                          </dt>
                          <dd className="mt-0.5 text-sm text-zinc-800">
                            {field.value || "—"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
};

export default PatientRecordsPage;
