"use client";

import { useEffect, useState } from "react";

import { PrescriptionType } from "@/app/Components/Type/type";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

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

const PatientPrescriptionsPage = () => {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  const [prescriptions, setPrescriptions] = useState<PrescriptionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();
    let isCurrent = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/prescriptions/patient/${encodeURIComponent(userId)}`,
          { signal: controller.signal },
        );
        const result = (await response.json()) as {
          success?: boolean;
          data?: PrescriptionType[];
        };

        if (!response.ok || !result.success) {
          throw new Error("Could not load your prescriptions.");
        }

        if (isCurrent) {
          setPrescriptions(Array.isArray(result.data) ? result.data : []);
        }
      } catch (loadError) {
        if (!isCurrent || (loadError as { name?: string })?.name === "AbortError") {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your prescriptions.",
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
        Sign in to view your prescriptions.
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
          Patient workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          My Prescriptions
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Prescriptions written for you by NHIMS doctors.
        </p>
      </div>

      {prescriptions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-700">
            No prescriptions yet
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            A doctor will add a prescription after your consultation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((prescription) => (
            <article
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              key={prescription._id}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {prescription.diagnosis || "Prescription"}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {prescription.doctorName || "Doctor"}
                  </p>
                </div>
                <span className="text-xs text-zinc-400">
                  {formatDate(prescription.createdAt)}
                </span>
              </div>

              <ul className="mt-3 divide-y divide-zinc-100">
                {(prescription.medicines ?? []).map((medicine, index) => (
                  <li
                    className="py-2.5"
                    key={medicine._id ?? `${medicine.name}-${index}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-zinc-900">
                        {medicine.name}
                      </p>
                      <span className="text-xs text-zinc-500">
                        {[medicine.dosage, medicine.duration]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                    {medicine.eatRule ? (
                      <p className="mt-0.5 text-xs text-teal-700">
                        {medicine.eatRule}
                      </p>
                    ) : null}
                    {medicine.notes ? (
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {medicine.notes}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>

              {prescription.advice ? (
                <div className="mt-3 rounded-lg bg-teal-50/60 px-3 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                    Advice
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-zinc-700">
                    {prescription.advice}
                  </p>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientPrescriptionsPage;
