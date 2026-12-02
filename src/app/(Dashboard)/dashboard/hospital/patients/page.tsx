"use client";

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import {
  HospitalPageSkeleton,
  HospitalState,
} from "@/app/Components/Hospital/HospitalState";
import { useHospitalWorkspace } from "@/app/Components/Hospital/useHospitalWorkspace";
import {
  bookingDateLabel,
  formatDate,
  formatDateTime,
  getInitials,
  loadPatientHistory,
  statusLabels,
  statusStyles,
  type PatientHistoryResult,
} from "@/app/Components/Hospital/workspace";

const HospitalPatientsPage = () => {
  const { session, isPending, data, loading, error, refresh } =
    useHospitalWorkspace();
  const [code, setCode] = useState("");
  const [searching, setSearching] = useState(false);
  const [history, setHistory] = useState<PatientHistoryResult | null>(null);

  if (isPending || loading) return <HospitalPageSkeleton />;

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

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const value = code.trim();
    if (!value) return;

    setSearching(true);

    try {
      const result = await loadPatientHistory(value);
      setHistory(result);
      toast.success(
        `Loaded history for ${result.patient.name || result.patient.patientId}.`,
      );
    } catch (searchError) {
      setHistory(null);
      toast.error(
        searchError instanceof Error
          ? searchError.message
          : "No patient found with that id.",
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Hospital workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Patients &amp; Bookings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          View patients seen at {hospital.hospitalName || "this hospital"}, new
          booking requests, and full history by patient ID.
        </p>
      </div>

      <form
        className="rounded-2xl border border-teal-100 bg-[#f5fbf9] p-4 sm:p-5"
        onSubmit={handleSearch}
      >
        <label
          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-800"
          htmlFor="hospital-patient-code"
        >
          Search patient history by ID
        </label>
        <p className="mt-1 text-xs text-zinc-500">
          Enter the readable patient ID, for example NHIMSPAT2612021234.
        </p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            autoComplete="off"
            className="h-11 min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            id="hospital-patient-code"
            onChange={(event) => setCode(event.target.value)}
            placeholder="NHIMSPAT…"
            type="search"
            value={code}
          />
          <button
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={searching}
            type="submit"
          >
            {searching ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Search history"
            )}
          </button>
          {history ? (
            <button
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              onClick={() => {
                setHistory(null);
                setCode("");
              }}
              type="button"
            >
              Clear
            </button>
          ) : null}
        </div>
      </form>

      {history ? (
        <section className="rounded-2xl border border-teal-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-100">
                {getInitials(history.patient.name)}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-zinc-900">
                  {history.patient.name || "Patient"}
                </h2>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  {history.patient.patientId || "No patient ID"}
                  {history.patient.email ? ` · ${history.patient.email}` : ""}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600">
              {history.bookings.length} visit
              {history.bookings.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Visits
              </h3>
              {history.bookings.length === 0 ? (
                <p className="mt-2 text-sm text-zinc-500">No visits recorded.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {history.bookings.map((booking) => {
                    const doctor = doctors.find(
                      (item) => item._id === booking.doctorId,
                    );

                    return (
                      <li
                        className="rounded-lg border border-zinc-200 bg-zinc-50/60 px-3 py-2.5"
                        key={booking._id}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-medium text-zinc-900">
                            {bookingDateLabel(booking)}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${
                              statusStyles[booking.status ?? "pending"]
                            }`}
                          >
                            {statusLabels[booking.status ?? "pending"] ??
                              booking.status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {doctor?.fullName || "Doctor"}
                          {booking.patientPhone
                            ? ` · ${booking.patientPhone}`
                            : ""}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Prescriptions
              </h3>
              {history.prescriptions.length === 0 ? (
                <p className="mt-2 text-sm text-zinc-500">
                  No prescriptions recorded.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {history.prescriptions.map((prescription) => (
                    <li
                      className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5"
                      key={prescription._id}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-zinc-900">
                          {prescription.diagnosis || "Prescription"}
                        </p>
                        <span className="text-[10px] text-zinc-400">
                          {formatDate(prescription.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {prescription.doctorName || "Doctor"}
                      </p>
                      <ul className="mt-1.5 space-y-0.5 text-xs text-zinc-600">
                        {(prescription.medicines ?? []).map((medicine, index) => (
                          <li key={`${medicine.name}-${index}`}>
                            {medicine.name}
                            {medicine.dosage ? ` · ${medicine.dosage}` : ""}
                            {medicine.eatRule ? ` · ${medicine.eatRule}` : ""}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {history.records.tests && history.records.tests.length > 0 ? (
            <div className="mt-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Test reports
              </h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {history.records.tests.map((test, index) => (
                  <li
                    className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5"
                    key={test._id ?? `${test.name}-${index}`}
                  >
                    <p className="text-sm font-medium text-zinc-900">
                      {test.name}
                    </p>
                    {test.result ? (
                      <p className="mt-0.5 text-xs text-zinc-600">
                        {test.result}
                      </p>
                    ) : null}
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {test.reportUrl ? (
                        <a
                          className="text-[11px] font-medium text-teal-700 underline underline-offset-2"
                          href={test.reportUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          View PDF report
                        </a>
                      ) : null}
                      <span className="text-[10px] text-zinc-400">
                        {formatDateTime(test.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Patients
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {patients.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Bookings
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
            Pending
          </p>
          <p className="mt-2 text-3xl font-bold text-zinc-900">
            {pendingBookings.length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-zinc-900">
            New patient bookings
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Requests waiting for a doctor or hospital to confirm.
          </p>
        </div>

        {pendingBookings.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-zinc-500">
            No pending bookings right now.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {pendingBookings.map((booking) => {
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
                      {booking.patientPhone ? ` · ${booking.patientPhone}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className="text-xs text-zinc-500">
                      {bookingDateLabel(booking)}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      Pending
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-zinc-900">All patients</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Everyone who has booked with a doctor at this hospital.
          </p>
        </div>

        {patients.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-zinc-500">
            No patients yet.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {patients.map((patient) => (
              <li
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                key={patient._id}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700 ring-1 ring-teal-100">
                    {getInitials(patient.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {patient.name || "Patient"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {patient.patientId || "No patient ID"}
                      {patient.email ? ` · ${patient.email}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] text-zinc-600">
                    {patient.visits} visit{patient.visits === 1 ? "" : "s"}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {formatDate(patient.latestDate)}
                  </span>
                  {patient.patientId ? (
                    <button
                      className="text-[11px] font-medium text-teal-700 underline underline-offset-2 hover:text-[#0a7362]"
                      onClick={() => {
                        setCode(patient.patientId ?? "");
                        void loadPatientHistory(patient.patientId ?? "")
                          .then(setHistory)
                          .catch(() =>
                            toast.error("Could not load this patient."),
                          );
                      }}
                      type="button"
                    >
                      View history
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default HospitalPatientsPage;
