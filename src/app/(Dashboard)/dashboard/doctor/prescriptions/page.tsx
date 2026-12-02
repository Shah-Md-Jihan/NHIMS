"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import {
  PrescriptionMedicine,
  PrescriptionType,
} from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

interface BookingType {
  _id: string;
  doctorId: string;
  patient?: string;
  patientName?: string;
  patientPhone?: string;
}

interface PatientUser {
  _id: string;
  name?: string;
  email?: string;
}

interface PatientOption {
  id: string;
  name: string;
  contact: string;
}

interface MedicineInput extends PrescriptionMedicine {
  id: string;
}

const eatRules = [
  "Before meal",
  "After meal",
  "With meal",
  "Empty stomach",
  "Any time",
];

const makeEmptyMedicine = (): MedicineInput => ({
  id: crypto.randomUUID(),
  name: "",
  dosage: "",
  eatRule: "After meal",
  duration: "",
  notes: "",
});

const inputClassName =
  "h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:bg-zinc-100";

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

const DoctorPrescriptionsPage = () => {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  const [doctorId, setDoctorId] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [patientId, setPatientId] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [advice, setAdvice] = useState("");
  const [medicines, setMedicines] = useState<MedicineInput[]>([
    makeEmptyMedicine(),
  ]);

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();
    let isCurrent = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const doctorResponse = await fetch(
          `${API_BASE_URL}/doctors/user/${encodeURIComponent(userId)}`,
          { signal: controller.signal },
        );
        const doctorResult = (await doctorResponse.json()) as {
          success: boolean;
          data?: { _id: string; fullName?: string } | null;
        };

        if (!doctorResult.data) {
          throw new Error("No doctor profile is linked to this account.");
        }

        const doctor = doctorResult.data;
        setDoctorId(doctor._id);
        setDoctorName(doctor.fullName || "");

        const [bookingsResponse, patientsResponse, prescriptionsResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/my-patients/${doctor._id}`, {
              signal: controller.signal,
            }),
            fetch(`${API_BASE_URL}/patients`, { signal: controller.signal }),
            fetch(`${API_BASE_URL}/prescriptions/doctor/${doctor._id}`, {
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

        const users = new Map(
          (patientsResult.data ?? []).map((patient) => [patient._id, patient]),
        );
        const options = new Map<string, PatientOption>();

        (bookingsResult.data ?? []).forEach((booking) => {
          if (!booking.patient || options.has(booking.patient)) return;

          const user = users.get(booking.patient);
          options.set(booking.patient, {
            id: booking.patient,
            name:
              user?.name || booking.patientName || booking.patientPhone || "Patient",
            contact: user?.email || booking.patientPhone || "",
          });
        });

        if (isCurrent) {
          setPatients(Array.from(options.values()));
          setPrescriptions(
            Array.isArray(prescriptionsResult.data)
              ? prescriptionsResult.data
              : [],
          );
        }
      } catch (loadError) {
        if (!isCurrent || (loadError as { name?: string })?.name === "AbortError") {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your patients.",
        );
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    void load();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [isPending, userId]);

  const effectivePatientId = patientId || patients[0]?.id || "";

  const updateMedicine = (
    id: string,
    key: keyof MedicineInput,
    value: string,
  ) => {
    setMedicines((current) =>
      current.map((medicine) =>
        medicine.id === id ? { ...medicine, [key]: value } : medicine,
      ),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!effectivePatientId) {
      toast.error("Select a patient.");
      return;
    }

    const validMedicines = medicines
      .map((medicine) => ({
        name: medicine.name.trim(),
        dosage: medicine.dosage?.trim() ?? "",
        eatRule: medicine.eatRule?.trim() ?? "",
        duration: medicine.duration?.trim() ?? "",
        notes: medicine.notes?.trim() ?? "",
      }))
      .filter((medicine) => medicine.name.length > 0);

    if (validMedicines.length === 0) {
      toast.error("Add at least one medicine.");
      return;
    }

    const patient = patients.find((item) => item.id === effectivePatientId);
    setSaving(true);

    try {
      const response = await fetch(`${API_BASE_URL}/prescriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: effectivePatientId,
          patientName: patient?.name ?? "",
          doctorId,
          doctorName,
          diagnosis,
          advice,
          medicines: validMedicines,
          actorId: userId ?? null,
          actorName: session?.user?.name ?? doctorName,
          actorRole: "doctor",
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: PrescriptionType;
      } | null;

      if (!response.ok || !result?.success || !result.data) {
        throw new Error(result?.message || "Could not save the prescription.");
      }

      setPrescriptions((current) => [result.data as PrescriptionType, ...current]);
      setDiagnosis("");
      setAdvice("");
      setMedicines([makeEmptyMedicine()]);
      toast.success("Prescription saved.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Could not save the prescription.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (isPending || (Boolean(userId) && loading)) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <span className="loading loading-bars loading-xl text-teal-700" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center text-sm text-zinc-600">
        Sign in with a doctor account to write prescriptions.
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Doctor workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          E-Prescriptions
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Write a prescription for one of your patients and review the ones you
          have already issued.
        </p>
      </div>

      <form
        className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
        onSubmit={handleSubmit}
      >
        <h2 className="text-sm font-semibold text-zinc-900">
          New prescription
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-[13px] font-medium text-zinc-700">
              Patient <span className="text-red-500">*</span>
            </span>
            <select
              className={`${inputClassName} h-11`}
              disabled={saving || patients.length === 0}
              onChange={(event) => setPatientId(event.target.value)}
              value={effectivePatientId}
            >
              {patients.length === 0 ? (
                <option value="">No patients available</option>
              ) : (
                patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                    {patient.contact ? ` · ${patient.contact}` : ""}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-[13px] font-medium text-zinc-700">
              Diagnosis
            </span>
            <input
              className={`${inputClassName} h-11`}
              disabled={saving}
              onChange={(event) => setDiagnosis(event.target.value)}
              placeholder="e.g. Acute bronchitis"
              value={diagnosis}
            />
          </label>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Medicines
            </p>
            <button
              className="text-xs font-medium text-teal-700 hover:text-teal-800"
              onClick={() =>
                setMedicines((current) => [...current, makeEmptyMedicine()])
              }
              type="button"
            >
              + Add medicine
            </button>
          </div>

          <div className="mt-2 space-y-2">
            {medicines.map((medicine) => (
              <div
                className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3"
                key={medicine.id}
              >
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    className={inputClassName}
                    disabled={saving}
                    onChange={(event) =>
                      updateMedicine(medicine.id, "name", event.target.value)
                    }
                    placeholder="Medicine name *"
                    value={medicine.name}
                  />
                  <input
                    className={inputClassName}
                    disabled={saving}
                    onChange={(event) =>
                      updateMedicine(medicine.id, "dosage", event.target.value)
                    }
                    placeholder="Dosage (e.g. 500 mg)"
                    value={medicine.dosage ?? ""}
                  />
                  <select
                    className={inputClassName}
                    disabled={saving}
                    onChange={(event) =>
                      updateMedicine(medicine.id, "eatRule", event.target.value)
                    }
                    value={medicine.eatRule ?? "After meal"}
                  >
                    {eatRules.map((rule) => (
                      <option key={rule} value={rule}>
                        {rule}
                      </option>
                    ))}
                  </select>
                  <input
                    className={inputClassName}
                    disabled={saving}
                    onChange={(event) =>
                      updateMedicine(medicine.id, "duration", event.target.value)
                    }
                    placeholder="Duration (e.g. 7 days)"
                    value={medicine.duration ?? ""}
                  />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    className={inputClassName}
                    disabled={saving}
                    onChange={(event) =>
                      updateMedicine(medicine.id, "notes", event.target.value)
                    }
                    placeholder="Notes (optional)"
                    value={medicine.notes ?? ""}
                  />
                  <button
                    aria-label="Remove medicine"
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    disabled={saving || medicines.length === 1}
                    onClick={() =>
                      setMedicines((current) =>
                        current.filter((item) => item.id !== medicine.id),
                      )
                    }
                    type="button"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="text-[13px] font-medium text-zinc-700">Advice</span>
          <textarea
            className="min-h-20 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            disabled={saving}
            onChange={(event) => setAdvice(event.target.value)}
            placeholder="Rest, hydration, follow-up instructions…"
            value={advice}
          />
        </label>

        <button
          className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={saving || patients.length === 0}
          type="submit"
        >
          {saving ? "Saving…" : "Save prescription"}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900">
          Recent prescriptions
        </h2>

        {prescriptions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-5 py-10 text-center text-sm text-zinc-500">
            No prescriptions written yet.
          </div>
        ) : (
          prescriptions.map((prescription) => (
            <article
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              key={prescription._id}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {prescription.patientName || "Patient"}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {prescription.diagnosis || "No diagnosis recorded"}
                  </p>
                </div>
                <span className="text-xs text-zinc-400">
                  {formatDate(prescription.createdAt)}
                </span>
              </div>

              <ul className="mt-3 divide-y divide-zinc-100">
                {(prescription.medicines ?? []).map((medicine, index) => (
                  <li
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                    key={medicine._id ?? `${medicine.name}-${index}`}
                  >
                    <span className="font-medium text-zinc-800">
                      {medicine.name}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {[medicine.dosage, medicine.eatRule, medicine.duration]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>

              {prescription.advice ? (
                <p className="mt-2 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                  {prescription.advice}
                </p>
              ) : null}
            </article>
          ))
        )}
      </section>
    </div>
  );
};

export default DoctorPrescriptionsPage;
