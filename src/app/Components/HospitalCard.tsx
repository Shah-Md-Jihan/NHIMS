import Image from "next/image";
import { HospitalType } from "./Type/type";

const MapPinIcon = ({ className }: { className?: string }) => (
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
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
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
    strokeWidth="1.7"
    viewBox="0 0 24 24"
  >
    <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
    <path d="M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4" />
  </svg>
);

const PulseIcon = ({ className }: { className?: string }) => (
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
    <path d="M3 12h4l2-5 4 10 2-5h6" />
  </svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const getInitials = (name?: string) => {
  const parts = (name ?? "")
    .replace(/^hospital[:\s-]*/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "HR";
};

interface HospitalCardProps {
  hospital: HospitalType;
  onViewDetails: (hospital: HospitalType) => void;
}

const HospitalCard = ({ hospital, onViewDetails }: HospitalCardProps) => {
  const name = hospital.hospitalName?.trim() || "Unnamed hospital";
  const facilities = hospital.facilities ?? [];
  const hasEmergency = facilities.includes("Emergency Service");
  const city = hospital.district || hospital.division;
  const location = city ? `${city}, Bangladesh` : "Bangladesh";
  const highlight = facilities.slice(0, 3).join(" · ");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-[0_18px_40px_-26px_rgba(13,138,118,0.55)]">
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-[#e8f5f1] via-[#dceeea] to-[#c3e3dc]">
        {hospital.logoUrl ? (
          <Image
            alt={`${name} photo`}
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
            src={hospital.logoUrl}
          />
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute -right-10 -top-12 size-36 rounded-full border border-white/60"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -left-10 size-44 rounded-full border border-white/50"
            />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-20 flex-col items-center justify-center gap-1 rounded-2xl border border-white/80 bg-white/85 text-[#0d8a76] shadow-md shadow-teal-900/10">
                <BuildingIcon className="size-7" />
                <span className="text-[11px] font-bold tracking-[0.12em]">
                  {getInitials(name)}
                </span>
              </span>
            </div>
          </>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-transparent"
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="inline-flex max-w-[65%] items-center truncate rounded-full border border-white/80 bg-white/95 px-3 py-1 text-[11px] font-medium text-zinc-700 shadow-sm">
            <span className="truncate">
              {hospital.hospitalType || "Hospital"}
            </span>
          </span>

          {hasEmergency ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200/80 bg-[#e6f7ef] px-2.5 py-1 text-[11px] font-semibold text-[#0d8a76] shadow-sm">
              <PulseIcon className="size-3.5" />
              24/7 Emergency
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs text-zinc-500">
          <MapPinIcon className="size-3.5 shrink-0" />
          <span className="truncate">{location}</span>
        </p>

        <h2 className="mt-2 text-lg font-semibold leading-snug text-zinc-900">
          {name}
        </h2>

        <p className="mt-1.5 line-clamp-1 text-xs text-zinc-500">
          {highlight || "Facilities not listed"}
        </p>

        <div className="mt-auto pt-4">
          <dl className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3 text-xs">
            <div>
              <dt className="sr-only">Facilities</dt>
              <dd className="text-zinc-500">
                <span className="mr-1 font-semibold text-zinc-900">
                  {facilities.length}
                </span>
                {facilities.length === 1 ? "Facility" : "Facilities"}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Established year</dt>
              <dd className="text-zinc-500">
                <span className="mr-1 font-semibold text-zinc-900">
                  {hospital.establishedYear || "—"}
                </span>
                Established
              </dd>
            </div>
          </dl>

          <button
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#0d8a76]/50 bg-white px-4 text-sm font-medium text-[#0d8a76] transition-colors hover:border-[#0d8a76] hover:bg-[#e8f5f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 focus-visible:ring-offset-1"
            onClick={() => onViewDetails(hospital)}
            type="button"
          >
            View hospital details
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default HospitalCard;
