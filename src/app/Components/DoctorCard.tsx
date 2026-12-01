import React from "react";
import { DoctorType } from "./Type/type";
import Link from "next/link";

interface DoctorCardProps {
  doctor: DoctorType;
}

/* Charge is set to 0 for now, as requested. */
export const DOCTOR_CHARGE = 0;
export const DOCTOR_RATING = 4.9;

const getInitials = (name: string) => {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "DR";
};

const StarIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.6Z" />
  </svg>
);

const DoctorCard = ({ doctor }: DoctorCardProps) => {
  const initials = getInitials(doctor.fullName);
  const rating = DOCTOR_RATING.toFixed(1);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-teal-100/80 bg-white shadow-[0_10px_30px_-20px_rgba(13,138,118,0.45)] transition duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-[0_18px_40px_-22px_rgba(13,138,118,0.55)]">
      {/* Teal gradient banner with the doctor's initials. */}
      <div className="relative h-28 overflow-hidden bg-gradient-to-r from-[#e8f5f1] via-[#dceeea] to-[#cbe7e1]">
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-10 size-32 rounded-full border border-white/50"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-12 -left-8 size-36 rounded-full border border-white/40"
        />

        <div className="absolute inset-x-0 top-5 flex justify-center">
          <div className="flex size-20 items-center justify-center rounded-full bg-[#0d8a76] text-2xl font-semibold text-white shadow-md shadow-teal-900/15 ring-4 ring-white/70">
            {initials}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4 text-center">
        <h2 className="text-base font-semibold leading-snug text-zinc-900">
          {doctor.fullName}
        </h2>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-zinc-500">
          <StarIcon className="size-3.5 text-amber-400" />
          <span className="font-medium text-zinc-700">{rating}</span>
          <span aria-hidden="true">·</span>
          <span>{doctor.yearsOfExperience} years experience</span>
        </div>

        <p className="mt-3 inline-flex justify-center rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
          {doctor.specialization}
        </p>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">
          {doctor.medicalQualification}
        </p>

        <div className="mt-3 space-y-1 rounded-xl bg-zinc-50/70 px-3 py-2 text-left text-[11px] text-zinc-500">
          <p className="flex gap-1">
            <span className="shrink-0 font-medium text-zinc-700">BMDC:</span>
            <span className="truncate">
              {doctor.bmdcRegistrationNumber || "Not provided"}
            </span>
          </p>
          <p className="flex gap-1">
            <span className="shrink-0 font-medium text-zinc-700">
              Hospital:
            </span>
            <span className="truncate">
              {doctor.currentHospitalAffiliation || "Not provided"}
            </span>
          </p>
        </div>

        <div className="mt-auto pt-4">
          <Link href={`/doctors/${doctor._id}`}>
            <button
              className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              type="button"
            >
              View details
            </button>
          </Link>
        </div>
      </div>
    </article>
  );
};

export default DoctorCard;
