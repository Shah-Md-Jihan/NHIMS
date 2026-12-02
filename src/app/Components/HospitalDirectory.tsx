"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import HospitalCard from "./HospitalCard";
import { HospitalType } from "./Type/type";

const SearchIcon = ({ className }: { className?: string }) => (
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
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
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
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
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
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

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

const ExternalLinkIcon = ({ className }: { className?: string }) => (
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
    <path d="M14 4h6v6" />
    <path d="m20 4-10 10" />
    <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
  </svg>
);

const getLocation = (hospital: HospitalType) => {
  const city = hospital.district || hospital.division;
  const area = [hospital.upazila, city].filter(Boolean).join(", ");

  if (hospital.fullAddress) return hospital.fullAddress;
  if (area) return `${area}, Bangladesh`;

  return "Bangladesh";
};

const DetailItem = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="min-w-0">
    <dt className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
      {label}
    </dt>
    <dd className="mt-1 break-words text-sm leading-relaxed text-zinc-700">
      {children || "—"}
    </dd>
  </div>
);

const HospitalDetailsModal = ({
  hospital,
  onClose,
}: {
  hospital: HospitalType;
  onClose: () => void;
}) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const facilities = hospital.facilities ?? [];
  const name = hospital.hospitalName?.trim() || "Unnamed hospital";

  return (
    <div
      aria-label={`${name} details`}
      aria-modal="true"
      className="fixed inset-0 z-[80] flex items-end justify-center bg-zinc-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-zinc-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-100 bg-[#e8f5f1] text-[#0d8a76]">
              {hospital.logoUrl ? (
                <Image
                  alt={`${name} photo`}
                  className="object-cover"
                  fill
                  sizes="44px"
                  src={hospital.logoUrl}
                />
              ) : (
                <BuildingIcon className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-zinc-900">
                {name}
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
                <MapPinIcon className="size-3.5 shrink-0" />
                <span className="truncate">{getLocation(hospital)}</span>
              </p>
            </div>
          </div>

          <button
            aria-label="Close hospital details"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40"
            onClick={onClose}
            type="button"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="space-y-6 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-teal-100 bg-[#e8f5f1] px-2.5 py-1 text-[11px] font-medium text-teal-800">
              {hospital.hospitalType || "Hospital"}
            </span>
            {facilities.includes("Emergency Service") ? (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                24/7 Emergency
              </span>
            ) : null}
            {hospital.establishedYear ? (
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
                Established {hospital.establishedYear}
              </span>
            ) : null}
          </div>

          {hospital.fullAddress ? (
            <section>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
                Address
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-zinc-700">
                {hospital.fullAddress}
                {hospital.postalCode ? `, ${hospital.postalCode}` : ""}
              </p>
            </section>
          ) : null}

          <section>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
              Hospital information
            </h3>
            <dl className="mt-2 grid gap-4 sm:grid-cols-2">
              <DetailItem label="Registration number">
                {hospital.hospitalRegistrationNumber}
              </DetailItem>
              <DetailItem label="Hospital ID">{hospital.hospitalId}</DetailItem>
              <DetailItem label="Official phone">
                {hospital.officialContactNumber ? (
                  <a
                    className="font-medium text-teal-700 hover:text-[#0a7362]"
                    href={`tel:${hospital.officialContactNumber}`}
                  >
                    {hospital.officialContactNumber}
                  </a>
                ) : null}
              </DetailItem>
              <DetailItem label="Official email">
                {hospital.officialEmail ? (
                  <a
                    className="break-all font-medium text-teal-700 hover:text-[#0a7362]"
                    href={`mailto:${hospital.officialEmail}`}
                  >
                    {hospital.officialEmail}
                  </a>
                ) : null}
              </DetailItem>
              <DetailItem label="Website">
                {hospital.websiteUrl ? (
                  <a
                    className="inline-flex items-center gap-1 break-all font-medium text-teal-700 hover:text-[#0a7362]"
                    href={hospital.websiteUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {hospital.websiteUrl}
                    <ExternalLinkIcon className="size-3 shrink-0" />
                  </a>
                ) : null}
              </DetailItem>
              <DetailItem label="Location">
                {hospital.googleMapsLocation ? (
                  <a
                    className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-[#0a7362]"
                    href={hospital.googleMapsLocation}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open on Google Maps
                    <ExternalLinkIcon className="size-3 shrink-0" />
                  </a>
                ) : null}
              </DetailItem>
            </dl>
          </section>

          <section>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
              Facilities
            </h3>
            {facilities.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {facilities.map((facility) => (
                  <li
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600"
                    key={facility}
                  >
                    {facility}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-zinc-400">
                No facilities recorded.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

const HospitalDirectory = ({ hospitals }: { hospitals: HospitalType[] }) => {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("");
  const [selected, setSelected] = useState<HospitalType | null>(null);

  const divisions = Array.from(
    new Set(hospitals.map((hospital) => hospital.division?.trim()).filter(Boolean)),
  ).sort((a, b) => String(a).localeCompare(String(b))) as string[];

  const normalizedSearch = search.trim().toLowerCase();

  const filteredHospitals = hospitals.filter((hospital) => {
    if (division && hospital.division !== division) return false;
    if (!normalizedSearch) return true;

    return [
      hospital.hospitalName,
      hospital.hospitalType,
      hospital.district,
      hospital.upazila,
      hospital.division,
      hospital.fullAddress,
      hospital.hospitalRegistrationNumber,
      hospital.officialEmail,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(normalizedSearch),
      );
  });

  const hasActiveFilters = Boolean(search.trim() || division);

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setDivision("");
  };

  return (
    <>
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-3">
        <form
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput);
          }}
          role="search"
        >
          <label className="relative block flex-1" htmlFor="hospital-search">
            <span className="sr-only">Search hospital name</span>
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              autoComplete="off"
              className="h-11 w-full rounded-xl border border-transparent bg-transparent pl-10 pr-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600/30 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
              id="hospital-search"
              onChange={(event) => {
                setSearchInput(event.target.value);

                if (!event.target.value) setSearch("");
              }}
              placeholder="Search hospital name"
              type="search"
              value={searchInput}
            />
          </label>

          <span
            aria-hidden="true"
            className="hidden h-8 w-px bg-zinc-200 sm:block"
          />

          <div className="relative sm:w-56">
            <label className="sr-only" htmlFor="hospital-division">
              Filter by division
            </label>
            <select
              className="h-11 w-full appearance-none rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 pr-9 text-sm text-zinc-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 sm:border-transparent sm:bg-transparent"
              id="hospital-division"
              onChange={(event) => setDivision(event.target.value)}
              value={division}
            >
              <option value="">All divisions</option>
              {divisions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          </div>

          <button
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#0d8a76] px-6 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            type="submit"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-zinc-600">
          Showing{" "}
          <span className="font-semibold text-zinc-900">
            {filteredHospitals.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-zinc-900">
            {hospitals.length}
          </span>{" "}
          {hospitals.length === 1 ? "hospital" : "hospitals"}
        </p>

        {hasActiveFilters ? (
          <button
            className="text-xs font-medium text-teal-700 underline decoration-teal-200 underline-offset-2 transition-colors hover:text-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
            onClick={resetFilters}
            type="button"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {hospitals.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-14 text-center">
          <BuildingIcon className="mx-auto size-8 text-zinc-300" />
          <p className="mt-3 text-sm font-medium text-zinc-700">
            No hospitals available yet
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Verified hospitals will appear here once they are approved.
          </p>
        </div>
      ) : filteredHospitals.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-14 text-center">
          <SearchIcon className="mx-auto size-8 text-zinc-300" />
          <p className="mt-3 text-sm font-medium text-zinc-700">
            No hospitals match your filters
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Try a different name or division, or clear the filters.
          </p>
          <button
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
            onClick={resetFilters}
            type="button"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredHospitals.map((hospital) => (
            <HospitalCard
              hospital={hospital}
              key={hospital._id}
              onViewDetails={setSelected}
            />
          ))}
        </div>
      )}

      {selected ? (
        <HospitalDetailsModal
          hospital={selected}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </>
  );
};

export default HospitalDirectory;
