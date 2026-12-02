import Image from "next/image";
import React from "react";
import { PatientType } from "../Type/type";

const roleStyles: Record<PatientType["role"], string> = {
  admin: "bg-violet-50 text-violet-700 ring-violet-600/20",
  doctor: "bg-teal-50 text-teal-700 ring-teal-600/20",
  patient: "bg-sky-50 text-sky-700 ring-sky-600/20",
  hospital: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const PatientList = ({ patients }: { patients: PatientType[] }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-zinc-100">
          <thead className="bg-zinc-50/80">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              <th className="px-5 py-4">Patient</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Verification</th>
              <th className="px-5 py-4">Joined</th>
              <th className="px-5 py-4">Last Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {patients.map((patient) => {
              const { _id, patientId, name, email, emailVerified, image, createdAt, updatedAt, role } = patient;
              const initial = name?.trim().charAt(0).toUpperCase() || "P";

              return (
                <tr key={_id} className="transition-colors hover:bg-zinc-50/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e8f5f1] text-sm font-semibold text-[#0d8a76] ring-1 ring-teal-100">
                        {image ? (
                          <Image
                            src={image}
                            alt={name}
                            fill
                            sizes="40px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <span>{initial}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-zinc-900">{name}</p>
                        <p className="truncate text-xs text-zinc-500">
                          {patientId
                            ? `Patient ID: ${patientId}`
                            : `ID: ${_id.slice(-6).toUpperCase()}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-zinc-700">{email}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${roleStyles[role]}`}>
                      {role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                        emailVerified
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                          : "bg-amber-50 text-amber-700 ring-amber-600/20"
                      }`}
                    >
                      <span className={`size-1.5 rounded-full ${emailVerified ? "bg-emerald-500" : "bg-amber-500"}`} />
                      {emailVerified ? "Verified" : "Unverified"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-zinc-600">{formatDate(createdAt)}</td>
                  <td className="px-5 py-4 text-sm text-zinc-600">{formatDate(updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-zinc-100 lg:hidden">
        {patients.map((patient) => {
          const { _id, patientId, name, email, emailVerified, image, createdAt, updatedAt, role } = patient;
          const initial = name?.trim().charAt(0).toUpperCase() || "P";

          return (
            <article key={_id} className="p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e8f5f1] text-sm font-semibold text-[#0d8a76] ring-1 ring-teal-100">
                  {image ? (
                    <Image
                      src={image}
                      alt={name}
                      fill
                      sizes="44px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <span>{initial}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900">{name}</p>
                      <p className="truncate text-xs text-zinc-500">{email}</p>
                    </div>
                    <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${roleStyles[role]}`}>
                      {role}
                    </span>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {patientId ? (
                      <div className="col-span-2">
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">Patient ID</dt>
                        <dd className="mt-0.5 break-all font-mono text-xs text-zinc-700">{patientId}</dd>
                      </div>
                    ) : null}
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">Verification</dt>
                      <dd className="mt-1">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                            emailVerified
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                              : "bg-amber-50 text-amber-700 ring-amber-600/20"
                          }`}
                        >
                          <span className={`size-1.5 rounded-full ${emailVerified ? "bg-emerald-500" : "bg-amber-500"}`} />
                          {emailVerified ? "Verified" : "Unverified"}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">Joined</dt>
                      <dd className="mt-0.5 text-zinc-700">{formatDate(createdAt)}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">Last Updated</dt>
                      <dd className="mt-0.5 text-zinc-700">{formatDate(updatedAt)}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default PatientList;
