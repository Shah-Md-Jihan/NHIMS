import React, { Suspense } from "react";
import Link from "next/link";
import DoctorBookingPanel from "@/app/Components/DoctorBookingPanel";
import { DOCTOR_CHARGE, DOCTOR_RATING } from "@/app/Components/DoctorCard";
import { DoctorType } from "@/app/Components/Type/type";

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

const BadgeIcon = ({ className }: { className?: string }) => (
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
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const BuildingIcon = ({ className }: { className?: string }) => (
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
    <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
    <path d="M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4" />
  </svg>
);

const PhoneIcon = ({ className }: { className?: string }) => (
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
    <path d="M6.6 3h3l1.4 4-2 1.4a13 13 0 0 0 6.6 6.6L17 13.2l4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 6.2 2 2 0 0 1 6.6 3Z" />
  </svg>
);

const WalletIcon = ({ className }: { className?: string }) => (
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
    <rect height="13" rx="2" width="18" x="3" y="6" />
    <path d="M3 10h18M16 14h2" />
  </svg>
);

const getInitials = (name: string) => {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DR"
  );
};

const InfoTile = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5">
    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-sm font-medium text-zinc-800">
        {value}
      </p>
    </div>
  </div>
);

const DoctorDetailsFallback = () => (
  <div className="min-h-screen bg-white text-zinc-900">
    <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        <div className="h-[420px] animate-pulse rounded-2xl border border-zinc-200 bg-zinc-50" />
        <div className="h-[420px] animate-pulse rounded-2xl border border-zinc-200 bg-zinc-50" />
      </div>
    </section>
  </div>
);

const DoctorDetails = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => (
  <Suspense fallback={<DoctorDetailsFallback />}>
    <DoctorDetailsContent params={params} />
  </Suspense>
);

const DoctorDetailsContent = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;

  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/doctors/${id}`, {
    next: { revalidate: 2000 },
  });

  const { data: doctor }: { data: DoctorType } = await res.json();

  console.log(doctor);

  if (!doctor) {
    return (
      <div className="min-h-screen bg-white text-zinc-900">
        <section className="mx-auto flex min-h-96 w-full max-w-[1440px] flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
          <h1 className="text-2xl font-bold text-zinc-900">
            Doctor not found
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            This doctor profile is not available right now.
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

  const initials = getInitials(doctor.fullName);
  const experience = doctor.yearsOfExperience || "0";

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6">
          <Link
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 transition-colors hover:text-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
            href="/doctors"
          >
            <ArrowLeftIcon className="size-4" />
            Back to doctors
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
          <article className="overflow-hidden rounded-2xl border border-teal-100/80 bg-white shadow-[0_10px_30px_-20px_rgba(13,138,118,0.45)]">
            <div className="relative h-32 overflow-hidden bg-gradient-to-r from-[#e8f5f1] via-[#dceeea] to-[#cbe7e1] sm:h-40">
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-12 size-40 rounded-full border border-white/50"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-16 -left-10 size-44 rounded-full border border-white/40"
              />
              <div className="absolute -bottom-10 left-5 flex size-24 items-center justify-center rounded-full bg-[#0d8a76] text-2xl font-semibold text-white shadow-md shadow-teal-900/15 ring-4 ring-white sm:left-8 sm:size-28 sm:text-3xl">
                {initials}
              </div>
            </div>

            <div className="px-5 pb-6 pt-14 sm:px-8 sm:pb-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-teal-700">
                    Verified doctor
                  </p>
                  <h1 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-[30px]">
                    {doctor.fullName}
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500">
                    {doctor.specialization}
                  </p>
                  {doctor.status === "approved" ? (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                      <span className="size-1.5 rounded-full bg-teal-600" />
                      Accepting appointments
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                    <StarIcon className="size-3.5 text-amber-400" />
                    {DOCTOR_RATING.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f5f1] px-3 py-1.5 text-xs font-medium text-[#0d8a76]">
                    <ClockIcon className="size-3.5" />
                    {experience} years experience
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <InfoTile
                  icon={<BadgeIcon className="size-4" />}
                  label="BMDC registration"
                  value={doctor.bmdcRegistrationNumber || "Not provided"}
                />
                <InfoTile
                  icon={<BuildingIcon className="size-4" />}
                  label="Hospital affiliation"
                  value={doctor.currentHospitalAffiliation || "Not provided"}
                />
                <InfoTile
                  icon={<PhoneIcon className="size-4" />}
                  label="Professional phone"
                  value={doctor.professionalPhoneNumber || "Not provided"}
                />
                <InfoTile
                  icon={<WalletIcon className="size-4" />}
                  label="Consultation charge"
                  value={`৳${DOCTOR_CHARGE}`}
                />
              </div>

              <div className="mt-7 border-t border-zinc-100 pt-6">
                <h2 className="text-base font-semibold text-zinc-900">
                  Qualification &amp; focus
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {doctor.medicalQualification}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                  Consultations are scheduled in 30-minute slots. Choose a date
                  and time to add patient details and request a booking.
                </p>
              </div>
            </div>
          </article>

          <div className="lg:sticky lg:top-24">
            <DoctorBookingPanel doctor={doctor} />
          </div>
        </div>
      </section>
    </div>
  );
};

export default DoctorDetails;
