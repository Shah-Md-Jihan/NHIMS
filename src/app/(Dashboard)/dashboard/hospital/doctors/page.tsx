"use client";

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import { HospitalPageSkeleton, HospitalState } from "@/app/Components/Hospital/HospitalState";
import { useHospitalWorkspace } from "@/app/Components/Hospital/useHospitalWorkspace";
import { API_BASE_URL, formatDate } from "@/app/Components/Hospital/workspace";

const inputClassName =
  "h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:bg-zinc-100";

const emptyForm = {
  fullName: "",
  specialization: "",
  medicalQualification: "",
  bmdcRegistrationNumber: "",
  yearsOfExperience: "",
  professionalPhoneNumber: "",
};

const HospitalDoctorsPage = () => {
  const { session, isPending, data, loading, error, refresh } =
    useHospitalWorkspace();
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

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

  const { hospital, doctors } = data;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.fullName.trim()) {
      toast.error("Enter the doctor's full name.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/hospital-doctors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          hospitalId: hospital.hospitalId,
          hospitalName: hospital.hospitalName,
          actorId: session?.user?.id ?? null,
          actorName: session?.user?.name ?? "Hospital admin",
          actorRole: session?.user?.role ?? "hospital",
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Could not add the doctor.");
      }

      toast.success(result.message || "Doctor added.");
      setForm(emptyForm);
      setShowForm(false);
      refresh();
    } catch (submitError) {
      toast.error(
        submitError instanceof Error
          ? submitError.message
          : "Could not add the doctor.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id: string, name: string) => {
    if (!hospital.hospitalId) return;
    if (!window.confirm(`Remove ${name} from this hospital?`)) return;

    setRemovingId(id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/hospital-doctors/${id}?hospitalId=${encodeURIComponent(
          hospital.hospitalId,
        )}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actorId: session?.user?.id ?? null,
            actorName: session?.user?.name ?? "Hospital admin",
            actorRole: session?.user?.role ?? "hospital",
          }),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Could not remove the doctor.");
      }

      toast.success(result.message || "Doctor removed.");
      refresh();
    } catch (removeError) {
      toast.error(
        removeError instanceof Error
          ? removeError.message
          : "Could not remove the doctor.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Hospital workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Doctors
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Add specialists to {hospital.hospitalName || "your hospital"} and
            manage the current list.
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
          onClick={() => setShowForm((value) => !value)}
          type="button"
        >
          {showForm ? "Close form" : "+ Add doctor"}
        </button>
      </div>

      {showForm ? (
        <form
          className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
          onSubmit={handleSubmit}
        >
          <h2 className="text-sm font-semibold text-zinc-900">
            Add a doctor
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            The doctor is added to this hospital and appears in the public
            directory immediately.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Full name <span className="text-red-500">*</span>
              </span>
              <input
                className={inputClassName}
                disabled={submitting}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    fullName: event.target.value,
                  }))
                }
                placeholder="Dr. Sumon Ahmed"
                required
                value={form.fullName}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Specialization
              </span>
              <input
                className={inputClassName}
                disabled={submitting}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    specialization: event.target.value,
                  }))
                }
                placeholder="Cardiology"
                value={form.specialization}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Qualification
              </span>
              <input
                className={inputClassName}
                disabled={submitting}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    medicalQualification: event.target.value,
                  }))
                }
                placeholder="MBBS, FCPS"
                value={form.medicalQualification}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                BMDC registration
              </span>
              <input
                className={inputClassName}
                disabled={submitting}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    bmdcRegistrationNumber: event.target.value,
                  }))
                }
                placeholder="A-12345"
                value={form.bmdcRegistrationNumber}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Years of experience
              </span>
              <input
                className={inputClassName}
                disabled={submitting}
                min="0"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    yearsOfExperience: event.target.value,
                  }))
                }
                placeholder="5"
                type="number"
                value={form.yearsOfExperience}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Professional phone
              </span>
              <input
                className={inputClassName}
                disabled={submitting}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    professionalPhoneNumber: event.target.value,
                  }))
                }
                placeholder="+880 1712-345678"
                type="tel"
                value={form.professionalPhoneNumber}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              onClick={() => setShowForm(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Adding…" : "Add doctor"}
            </button>
          </div>
        </form>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Hospital doctors
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {doctors.length} {doctors.length === 1 ? "doctor" : "doctors"} in
              this hospital.
            </p>
          </div>
        </div>

        {doctors.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-zinc-700">
              No doctors are linked yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Add your first doctor with the button above.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {doctors.map((doctor) => {
              const canRemove =
                Boolean(hospital.hospitalId) &&
                doctor.hospitalId === hospital.hospitalId;

              return (
                <li
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  key={doctor._id}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-900">
                        {doctor.fullName}
                      </p>
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                        {doctor.doctorId || doctor.bmdcRegistrationNumber || "Doctor"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {doctor.specialization || "General Medicine"}
                      {doctor.medicalQualification
                        ? ` · ${doctor.medicalQualification}`
                        : ""}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {doctor.yearsOfExperience || "0"} yrs experience
                      {doctor.professionalPhoneNumber
                        ? ` · ${doctor.professionalPhoneNumber}`
                        : ""}
                      {doctor.createAt ? ` · Added ${formatDate(doctor.createAt)}` : ""}
                    </p>
                  </div>

                  {canRemove ? (
                    <button
                      className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={removingId === doctor._id}
                      onClick={() => handleRemove(doctor._id, doctor.fullName)}
                      type="button"
                    >
                      {removingId === doctor._id ? "Removing…" : "Remove"}
                    </button>
                  ) : (
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      Affiliated externally
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};

export default HospitalDoctorsPage;
