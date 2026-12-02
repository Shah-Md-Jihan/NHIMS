"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import { DoctorType } from "@/app/Components/Type/type";
import { ReportLink } from "@/app/Components/Reports/ReportLink";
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

interface PatientTest {
  _id?: string;
  name: string;
  result?: string;
  reportUrl?: string;
  doctorId?: string | null;
  doctorName?: string;
  createdAt?: string;
}

interface PatientNote {
  _id?: string;
  text: string;
  doctorId?: string | null;
  doctorName?: string;
  createdAt?: string;
}

interface PatientRecord {
  patientId: string;
  tests?: PatientTest[];
  notes?: PatientNote[];
  updatedAt?: string;
}

const statusRank: Record<BookingStatus, number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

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

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "P";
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

const getAppointmentLabel = (booking: BookingType) => {
  if (booking.bookingDate) return formatDateTime(booking.bookingDate);
  if (booking.date) {
    return `${booking.date}${booking.time ? ` · ${booking.time}` : ""}`;
  }

  return "—";
};

const capitalize = (value?: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "—";

const PageSkeleton = () => (
  <div className="flex min-h-64 items-center justify-center">
    <span className="loading loading-bars loading-xl" />
  </div>
);

const StatCard = ({
  label,
  value,
  dotClass,
}: {
  label: string;
  value: number;
  dotClass: string;
}) => (
  <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
    <div className="flex items-center gap-2">
      <span className={`size-2 rounded-full ${dotClass}`} />
      <p className="text-xs font-medium text-zinc-500">{label}</p>
    </div>
    <p className="mt-2 text-2xl font-bold text-zinc-900">{value}</p>
  </div>
);

const PatientRecordPanel = ({
  patientId,
  doctor,
}: {
  patientId: string;
  doctor: DoctorType;
}) => {
  const [record, setRecord] = useState<PatientRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [testName, setTestName] = useState("");
  const [testResult, setTestResult] = useState("");
  const [note, setNote] = useState("");
  const [savingTest, setSavingTest] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadRecord = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/patient-records/${encodeURIComponent(patientId)}`,
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("Failed to load records");

        const result = (await response.json()) as {
          success: boolean;
          data: PatientRecord | null;
        };

        setRecord(result.data ?? null);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setError("Could not load the shared patient records.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadRecord();

    return () => controller.abort();
  }, [patientId]);

  const handleAddTest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!testName.trim()) return;

    setSavingTest(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/patient-records/${encodeURIComponent(patientId)}/tests`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: testName,
            result: testResult,
            doctorId: doctor._id,
            doctorName: doctor.fullName,
          }),
        },
      );

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data: PatientRecord;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to add the test.");
      }

      setRecord(result.data);
      setTestName("");
      setTestResult("");
      toast.success("Test added to the shared patient record.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Failed to add the test.",
      );
    } finally {
      setSavingTest(false);
    }
  };

  const handleAddNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!note.trim()) return;

    setSavingNote(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/patient-records/${encodeURIComponent(patientId)}/notes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: note,
            doctorId: doctor._id,
            doctorName: doctor.fullName,
          }),
        },
      );

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data: PatientRecord;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to add the information.");
      }

      setRecord(result.data);
      setNote("");
      toast.success("Patient information added for all doctors.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Failed to add the information.",
      );
    } finally {
      setSavingNote(false);
    }
  };

  const tests = record?.tests ?? [];
  const notes = record?.notes ?? [];

  return (
    <div className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-5 sm:px-6">
      <div>
        <h3 className="text-sm font-semibold text-zinc-900">
          Shared medical records
        </h3>
        <p className="mt-1 text-xs text-zinc-500">
          Tests and patient information added here are visible to every doctor
          treating this patient.
        </p>
      </div>

      {loading ? (
        <div
          className="mt-4 flex items-center gap-2 text-sm text-teal-700"
          role="status"
        >
          <span className="loading loading-spinner loading-sm" />
          Loading shared records…
        </div>
      ) : error ? (
        <p className="mt-4 text-sm text-amber-700">{error}</p>
      ) : (
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Tests
            </h4>
            <ul className="mt-3 space-y-2">
              {tests.length === 0 ? (
                <li className="rounded-lg border border-dashed border-zinc-200 bg-white px-3 py-3 text-xs text-zinc-500">
                  No tests have been added yet.
                </li>
              ) : (
                tests.map((test, index) => (
                  <li
                    className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5"
                    key={test._id ?? `${test.name}-${index}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-zinc-900">
                        {test.name}
                      </p>
                      <span className="shrink-0 text-[10px] text-zinc-400">
                        {formatDateTime(test.createdAt)}
                      </span>
                    </div>
                    {test.result ? (
                      <p className="mt-1 text-xs text-zinc-600">
                        {test.result}
                      </p>
                    ) : null}
                    {test.reportUrl ? (
                      <p className="mt-1">
                        <ReportLink url={test.reportUrl} />
                      </p>
                    ) : null}
                    {test.doctorName ? (
                      <p className="mt-1 text-[11px] text-zinc-400">
                        Added by {test.doctorName}
                      </p>
                    ) : null}
                  </li>
                ))
              )}
            </ul>

            <form className="mt-3 space-y-2" onSubmit={handleAddTest}>
              <input
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                onChange={(event) => setTestName(event.target.value)}
                placeholder="Test name (e.g. CBC)"
                required
                type="text"
                value={testName}
              />
              <input
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                onChange={(event) => setTestResult(event.target.value)}
                placeholder="Result or notes (optional)"
                type="text"
                value={testResult}
              />
              <button
                className="inline-flex h-9 items-center justify-center rounded-lg bg-[#0d8a76] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={savingTest}
                type="submit"
              >
                {savingTest ? "Adding…" : "Add test"}
              </button>
            </form>
          </section>

          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Patient information
            </h4>
            <ul className="mt-3 space-y-2">
              {notes.length === 0 ? (
                <li className="rounded-lg border border-dashed border-zinc-200 bg-white px-3 py-3 text-xs text-zinc-500">
                  No shared patient information yet.
                </li>
              ) : (
                notes.map((item, index) => (
                  <li
                    className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5"
                    key={item._id ?? `${item.text}-${index}`}
                  >
                    <p className="whitespace-pre-line text-sm text-zinc-700">
                      {item.text}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px] text-zinc-400">
                      {item.doctorName ? (
                        <span>Added by {item.doctorName}</span>
                      ) : (
                        <span />
                      )}
                      <span>{formatDateTime(item.createdAt)}</span>
                    </div>
                  </li>
                ))
              )}
            </ul>

            <form className="mt-3 space-y-2" onSubmit={handleAddNote}>
              <textarea
                className="min-h-20 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                onChange={(event) => setNote(event.target.value)}
                placeholder="Diagnosis, allergies, prescriptions, or other notes…"
                required
                value={note}
              />
              <button
                className="inline-flex h-9 items-center justify-center rounded-lg bg-[#0d8a76] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={savingNote}
                type="submit"
              >
                {savingNote ? "Adding…" : "Add information"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

const MyPatientsPage = () => {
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
  const [updating, setUpdating] = useState<{
    id: string;
    status: BookingStatus;
  } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

    const loadPatients = async () => {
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
          throw new Error("Failed to load patients");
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
        setBookingsError("Could not load your patients. Please try again.");
      } finally {
        if (!controller.signal.aborted) setBookingsLoading(false);
      }
    };

    void loadPatients();

    return () => controller.abort();
  }, [doctorId]);

  const updateStatus = async (bookingId: string, status: BookingStatus) => {
    if (!doctor) return;

    setUpdating({ id: bookingId, status });

    try {
      const response = await fetch(
        `${API_BASE_URL}/my-patients/${bookingId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            doctorId: doctor._id,
            actorId: doctor.userId ?? null,
            actorName: doctor.fullName || "Doctor",
            actorRole: "doctor",
          }),
        },
      );

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update the patient.");
      }

      setBookings((current) =>
        current.map((booking) =>
          booking._id === bookingId ? { ...booking, status } : booking,
        ),
      );

      toast.success(
        status === "approved" ? "Patient approved." : "Patient rejected.",
      );
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update the patient.",
      );
    } finally {
      setUpdating(null);
    }
  };

  if (isPending) return <PageSkeleton />;

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-zinc-700">
          You need to sign in to view your patients.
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

  const pendingCount = bookings.filter(
    (booking) => (booking.status ?? "pending") === "pending",
  ).length;
  const approvedCount = bookings.filter(
    (booking) => booking.status === "approved",
  ).length;
  const rejectedCount = bookings.filter(
    (booking) => booking.status === "rejected",
  ).length;

  const sortedBookings = [...bookings].sort((a, b) => {
    const statusDiff =
      statusRank[a.status ?? "pending"] - statusRank[b.status ?? "pending"];
    if (statusDiff !== 0) return statusDiff;

    const aTime = new Date(a.bookingDate ?? a.date ?? 0).getTime();
    const bTime = new Date(b.bookingDate ?? b.date ?? 0).getTime();
    return bTime - aTime;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Doctor workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          My Patients
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Review appointment requests and keep shared patient records up to
          date.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          dotClass="bg-teal-600"
          label="Total patients"
          value={bookings.length}
        />
        <StatCard dotClass="bg-amber-500" label="Pending" value={pendingCount} />
        <StatCard
          dotClass="bg-emerald-600"
          label="Approved"
          value={approvedCount}
        />
        <StatCard dotClass="bg-red-500" label="Rejected" value={rejectedCount} />
      </div>

      {bookingsLoading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white">
          <span className="loading loading-spinner loading-lg text-teal-700" />
        </div>
      ) : bookingsError ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          {bookingsError}
        </div>
      ) : sortedBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-700">
            No patients have booked with you yet.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            New appointment requests will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedBookings.map((booking) => {
            const status = booking.status ?? "pending";
            const patient = booking.patient
              ? patientUsers[booking.patient]
              : undefined;
            const patientName =
              patient?.name || booking.patientPhone || "Patient";
            const isExpanded = expandedId === booking._id;
            const isUpdating = updating?.id === booking._id;
            const isApproved = status === "approved";
            const isRejected = status === "rejected";

            return (
              <article
                className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                key={booking._id}
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-3">
                      {patient?.image ? (
                        <Image
                          alt={patientName}
                          className="size-11 shrink-0 rounded-full object-cover ring-1 ring-teal-100"
                          height={44}
                          src={patient.image}
                          unoptimized
                          width={44}
                        />
                      ) : (
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-100">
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

                    <span
                      className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
                    >
                      {statusLabels[status]}
                    </span>
                  </div>

                  <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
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
                    <div>
                      <dt className="text-xs text-zinc-500">Appointment</dt>
                      <dd className="mt-0.5 font-medium text-zinc-800">
                        {getAppointmentLabel(booking)}
                      </dd>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <dt className="text-xs text-zinc-500">
                        Symptoms / notes
                      </dt>
                      <dd className="mt-0.5 text-zinc-700">
                        {booking.notes || "—"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <button
                      className={`inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 disabled:cursor-not-allowed disabled:opacity-60 ${
                        isApproved
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                          : "bg-[#0d8a76] text-white hover:bg-[#0a7362]"
                      }`}
                      disabled={isUpdating || isApproved}
                      onClick={() => updateStatus(booking._id, "approved")}
                      type="button"
                    >
                      {isUpdating && updating?.status === "approved"
                        ? "Approving…"
                        : isApproved
                          ? "Approved"
                          : "Approve"}
                    </button>

                    <button
                      className={`inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60 ${
                        isRejected
                          ? "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20"
                          : "border border-red-200 bg-white text-red-700 hover:bg-red-50"
                      }`}
                      disabled={isUpdating || isRejected}
                      onClick={() => updateStatus(booking._id, "rejected")}
                      type="button"
                    >
                      {isUpdating && updating?.status === "rejected"
                        ? "Rejecting…"
                        : isRejected
                          ? "Rejected"
                          : "Reject"}
                    </button>

                    <button
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : booking._id)
                      }
                      type="button"
                    >
                      {isExpanded ? "Hide records" : "Medical records"}
                    </button>
                  </div>
                </div>

                {isExpanded ? (
                  booking.patient ? (
                    <PatientRecordPanel
                      doctor={doctor}
                      patientId={booking.patient}
                    />
                  ) : (
                    <div className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-5 text-sm text-zinc-500 sm:px-6">
                      This booking is not linked to a registered patient, so
                      shared records are unavailable.
                    </div>
                  )
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyPatientsPage;
