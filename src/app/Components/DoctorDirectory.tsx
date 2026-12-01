"use client";

import React, { useEffect, useRef, useState } from "react";
import { DoctorType } from "./Type/type";
import DoctorCard from "./DoctorCard";

interface PaginationType {
  totalDoctors: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

interface DoctorDirectoryProps {
  doctors: DoctorType[];
  pagination?: PaginationType;
  hospitals?: string[];
}

interface DoctorsResponse {
  success: boolean;
  data: DoctorType[];
  hospitals?: string[];
  pagination?: PaginationType;
}

type ExperienceFilter = "all" | "0-5" | "5-10" | "10+";
type ChargeFilter = "any" | "free" | "upTo500" | "upTo1000";
type RatingFilter = "all" | "4.5+";
type SortOption = "recommended" | "experience" | "name";

const specialties = [
  "Dermatology",
  "Orthopedics",
  "Pediatrics",
  "Neurology",
  "Gynecology",
  "Cardiology",
] as const;

const experienceOptions: { value: ExperienceFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "0-5", label: "0–5 years" },
  { value: "5-10", label: "5–10 years" },
  { value: "10+", label: "10+ years" },
];

const chargeOptions: { value: ChargeFilter; label: string }[] = [
  { value: "any", label: "Any charge" },
  { value: "free", label: "Free (৳0)" },
  { value: "upTo500", label: "Up to ৳500" },
  { value: "upTo1000", label: "Up to ৳1000" },
];

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "experience", label: "Experience: high to low" },
  { value: "name", label: "Name: A–Z" },
];

const defaultPageInfo: PaginationType = {
  totalDoctors: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 6,
};

const SearchIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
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

const ChevronLeftIcon = ({ className }: { className?: string }) => (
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

const ChevronRightIcon = ({ className }: { className?: string }) => (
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
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const getPageNumbers = (
  current: number,
  total: number,
): (number | "ellipsis")[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let page = start; page <= end; page += 1) pages.push(page);
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);

  return pages;
};

const DoctorDirectory = ({
  doctors,
  pagination,
  hospitals = [],
}: DoctorDirectoryProps) => {
  const initialPageInfo = pagination ?? defaultPageInfo;
  const pageLimit = initialPageInfo.limit > 0 ? initialPageInfo.limit : 6;
  const [visibleDoctors, setVisibleDoctors] = useState<DoctorType[]>(doctors);
  const [pageInfo, setPageInfo] = useState<PaginationType>(initialPageInfo);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [hospital, setHospital] = useState("");
  const [hospitalOptions, setHospitalOptions] = useState<string[]>(hospitals);
  const [experience, setExperience] = useState<ExperienceFilter>("all");
  const [availableToday, setAvailableToday] = useState(false);
  const [acceptingNewPatients, setAcceptingNewPatients] = useState(false);
  const [chargeFilter, setChargeFilter] = useState<ChargeFilter>("any");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [sort, setSort] = useState<SortOption>("recommended");
  const [currentPage, setCurrentPage] = useState(initialPageInfo.currentPage || 1);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const lastRequest = useRef<string | null>(null);
  const isFirstRender = useRef(true);

  // Wait for a short pause in typing before asking the backend to search.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  const requestParams = new URLSearchParams({
    page: String(currentPage),
    limit: String(pageLimit),
  });

  if (debouncedSearch.trim()) {
    requestParams.set("search", debouncedSearch.trim());
  }
  if (specialization) requestParams.set("specialization", specialization);
  if (hospital) requestParams.set("hospital", hospital);
  if (experience !== "all") requestParams.set("experience", experience);
  if (availableToday) requestParams.set("availableToday", "true");
  if (acceptingNewPatients) {
    requestParams.set("acceptingNewPatients", "true");
  }
  if (chargeFilter !== "any") requestParams.set("charge", chargeFilter);
  if (ratingFilter !== "all") requestParams.set("rating", ratingFilter);
  if (sort !== "recommended") requestParams.set("sort", sort);

  const requestQuery = requestParams.toString();
  const initialQuery = new URLSearchParams({
    page: String(initialPageInfo.currentPage || 1),
    limit: String(pageLimit),
  }).toString();

  useEffect(() => {
    if (lastRequest.current === requestQuery) return;

    // The first page with the default filters is already rendered by the server.
    if (lastRequest.current === null && requestQuery === initialQuery) {
      lastRequest.current = requestQuery;
      return;
    }

    lastRequest.current = requestQuery;
    const controller = new AbortController();
    setIsLoading(true);
    setFetchError("");

    const loadDoctors = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/doctors?${requestQuery}`,
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("Failed to load doctors");

        const result = (await response.json()) as DoctorsResponse;
        if (!Array.isArray(result.data)) {
          throw new Error("Unexpected doctors response");
        }

        setVisibleDoctors(result.data);
        setPageInfo(result.pagination ?? defaultPageInfo);
        if (Array.isArray(result.hospitals)) {
          setHospitalOptions(result.hospitals);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setFetchError("Could not load doctors. Showing the previous results.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadDoctors();

    return () => controller.abort();
  }, [requestQuery, initialQuery]);

  const totalPages = Math.max(1, pageInfo.totalPages || 1);
  const activePage = Math.min(currentPage, totalPages);
  const pageDoctors = visibleDoctors;
  const pageNumbers = getPageNumbers(activePage, totalPages);

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setSpecialization("");
    setHospital("");
    setExperience("all");
    setAvailableToday(false);
    setAcceptingNewPatients(false);
    setChargeFilter("any");
    setRatingFilter("all");
    setSort("recommended");
    setCurrentPage(1);
  };

  const selectPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <>
      <aside
        aria-label="Doctor filters"
        className="lg:sticky lg:top-24 lg:self-start"
      >
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">Filters</h2>
            <button
              className="text-xs font-medium text-teal-700 transition-colors hover:text-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
              onClick={resetFilters}
              type="button"
            >
              Reset
            </button>
          </div>

          <div className="mt-5 space-y-5 sm:grid sm:grid-cols-2 sm:gap-5 sm:space-y-0 lg:block lg:space-y-5">
            <div>
              <label
                className="text-xs font-medium text-zinc-700"
                htmlFor="doctor-search"
              >
                Search doctor
              </label>
              <div className="relative mt-2">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                <input
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 pl-9 pr-3 text-xs text-zinc-700 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                  id="doctor-search"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Name or specialty"
                  type="search"
                  value={search}
                />
              </div>
            </div>

            <div>
              <label
                className="text-xs font-medium text-zinc-700"
                htmlFor="doctor-specialization"
              >
                Specialization
              </label>
              <div className="relative mt-2">
                <select
                  className="h-10 w-full appearance-none rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 pr-9 text-xs text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                  id="doctor-specialization"
                  onChange={(event) => {
                    setSpecialization(event.target.value);
                    setCurrentPage(1);
                  }}
                  value={specialization}
                >
                  <option value="">All specialties</option>
                  {specialties.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            <div>
              <label
                className="text-xs font-medium text-zinc-700"
                htmlFor="doctor-hospital"
              >
                Hospital
              </label>
              <div className="relative mt-2">
                <select
                  className="h-10 w-full appearance-none rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 pr-9 text-xs text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                  id="doctor-hospital"
                  onChange={(event) => {
                    setHospital(event.target.value);
                    setCurrentPage(1);
                  }}
                  value={hospital}
                >
                  <option value="">All hospitals</option>
                  {hospitalOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-700">Experience</p>
              <div
                aria-label="Experience"
                className="mt-2 flex flex-wrap gap-2"
                role="group"
              >
                {experienceOptions.map((option) => {
                  const active = experience === option.value;

                  return (
                    <button
                      aria-pressed={active}
                      className={`rounded-lg px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 ${
                        active
                          ? "bg-[#e8f5f1] font-medium text-[#0d8a76]"
                          : "border border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                      }`}
                      key={option.value}
                      onClick={() => {
                        setExperience(option.value);
                        setCurrentPage(1);
                      }}
                      type="button"
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-700">Availability</p>
              <div className="mt-3 space-y-2.5">
                <label className="flex items-center gap-2.5 text-xs text-zinc-600">
                  <input
                    checked={availableToday}
                    className="size-4 accent-[#0d8a76]"
                    onChange={(event) => {
                      setAvailableToday(event.target.checked);
                      setCurrentPage(1);
                    }}
                    type="checkbox"
                  />
                  Available today
                </label>
                <label className="flex items-center gap-2.5 text-xs text-zinc-600">
                  <input
                    checked={acceptingNewPatients}
                    className="size-4 accent-[#0d8a76]"
                    onChange={(event) => {
                      setAcceptingNewPatients(event.target.checked);
                      setCurrentPage(1);
                    }}
                    type="checkbox"
                  />
                  Accepting new patients
                </label>
              </div>
            </div>

            <div>
              <label
                className="text-xs font-medium text-zinc-700"
                htmlFor="doctor-charge"
              >
                Consultation charge
              </label>
              <div className="relative mt-2">
                <select
                  className="h-10 w-full appearance-none rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 pr-9 text-xs text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                  id="doctor-charge"
                  onChange={(event) => {
                    setChargeFilter(event.target.value as ChargeFilter);
                    setCurrentPage(1);
                  }}
                  value={chargeFilter}
                >
                  {chargeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-700">Rating</p>
              <div
                aria-label="Rating"
                className="mt-2 flex flex-wrap gap-2"
                role="group"
              >
                {(
                  [
                    { value: "all", label: "All ratings" },
                    { value: "4.5+", label: "4.5 and above" },
                  ] as { value: RatingFilter; label: string }[]
                ).map((option) => {
                  const active = ratingFilter === option.value;

                  return (
                    <button
                      aria-pressed={active}
                      className={`rounded-lg px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 ${
                        active
                          ? "bg-[#e8f5f1] font-medium text-[#0d8a76]"
                          : "border border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                      }`}
                      key={option.value}
                      onClick={() => {
                        setRatingFilter(option.value);
                        setCurrentPage(1);
                      }}
                      type="button"
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-zinc-600">
            <span className="font-semibold text-teal-700">
              {pageInfo.totalDoctors}
            </span>{" "}
            doctors found
          </p>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <label htmlFor="doctor-sort">Sort by:</label>
            <div className="relative">
              <select
                className="h-9 appearance-none rounded-lg border border-zinc-200 bg-white py-0 pl-2.5 pr-8 text-xs font-medium text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                id="doctor-sort"
                onChange={(event) => {
                  setSort(event.target.value as SortOption);
                  setCurrentPage(1);
                }}
                value={sort}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div
            className="mb-4 flex items-center gap-2 text-xs text-teal-700"
            role="status"
          >
            <span className="loading loading-spinner loading-sm"></span>
            Loading doctors…
          </div>
        ) : null}

        {fetchError ? (
          <div
            className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
            role="alert"
          >
            {fetchError}
          </div>
        ) : null}

        <div
          aria-busy={isLoading}
          className={`grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
            isLoading ? "opacity-60" : ""
          }`}
        >
          {pageDoctors.map((doctor) => (
            <DoctorCard doctor={doctor} key={doctor._id} />
          ))}
        </div>

        {pageDoctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-700">
              No doctors match your filters
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Try changing a filter or resetting the panel.
            </p>
          </div>
        ) : null}

        {totalPages > 1 ? (
          <nav
            aria-label="Doctor pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
          >
            <button
              aria-label="Previous page"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={isLoading || activePage === 1}
              onClick={() => selectPage(activePage - 1)}
              type="button"
            >
              <ChevronLeftIcon className="size-4" />
            </button>

            {pageNumbers.map((item, index) =>
              item === "ellipsis" ? (
                <span
                  className="inline-flex size-9 items-center justify-center text-xs text-zinc-400"
                  key={`ellipsis-${index}`}
                >
                  …
                </span>
              ) : (
                <button
                  aria-current={item === activePage ? "page" : undefined}
                  className={`inline-flex size-9 items-center justify-center rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-50 ${
                    item === activePage
                      ? "bg-[#0d8a76] text-white"
                      : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                  }`}
                  key={item}
                  disabled={isLoading}
                  onClick={() => selectPage(item)}
                  type="button"
                >
                  {item}
                </button>
              ),
            )}

            <button
              aria-label="Next page"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={isLoading || activePage === totalPages}
              onClick={() => selectPage(activePage + 1)}
              type="button"
            >
              <ChevronRightIcon className="size-4" />
            </button>

            <p aria-live="polite" className="sr-only">
              Page {activePage} of {totalPages}
            </p>
          </nav>
        ) : null}
      </div>
    </>
  );
};

export default DoctorDirectory;
