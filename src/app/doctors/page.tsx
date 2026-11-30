import React, { Suspense } from "react";
import { DoctorType } from "../Components/Type/type";
import DoctorCard from "../Components/DoctorCard";

interface PaginationType {
  totalDoctors: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

const doctorsData = async (): Promise<{
  success: boolean;
  data: DoctorType[];
  pagination: PaginationType;
}> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/doctors`);
  return await res.json();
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

/* Design-only filter panel. No filter behaviour is wired up. */
const FilterPanel = () => (
  <aside
    aria-label="Doctor filters"
    className="lg:sticky lg:top-24 lg:self-start"
  >
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-zinc-900">Filters</h2>
        <span className="text-xs font-medium text-teal-700">Reset</span>
      </div>

      <div className="mt-5 space-y-5 sm:grid sm:grid-cols-2 sm:gap-5 sm:space-y-0 lg:block lg:space-y-5">
        <div>
          <p className="text-xs font-medium text-zinc-700">Search doctor</p>
          <div className="mt-2 flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 text-zinc-400">
            <SearchIcon className="size-4 shrink-0" />
            <span className="text-xs">Name or specialty</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-zinc-700">Specialization</p>
          <div className="mt-2 flex h-10 items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 text-xs text-zinc-500">
            <span>All specialties</span>
            <ChevronDownIcon className="size-4 shrink-0" />
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-zinc-700">Experience</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-lg bg-[#e8f5f1] px-3 py-1.5 text-xs font-medium text-[#0d8a76]">
              0–5 years
            </span>
            <span className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-500">
              5–10 years
            </span>
            <span className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-500">
              10+ years
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-zinc-700">Availability</p>
          <div className="mt-3 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-4 items-center justify-center rounded border border-teal-600 bg-teal-600 text-[10px] font-bold text-white">
                ✓
              </span>
              <span className="text-xs text-zinc-600">Available today</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="size-4 rounded border border-zinc-300" />
              <span className="text-xs text-zinc-600">
                Accepting new patients
              </span>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-zinc-700">
            Consultation charge
          </p>
          <div className="mt-2 flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs text-zinc-500">
            <span>Up to ৳0</span>
            <span className="font-medium text-teal-700">Free</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-zinc-700">Rating</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-lg bg-[#e8f5f1] px-3 py-1.5 text-xs font-medium text-[#0d8a76]">
              4.5 and above
            </span>
            <span className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-500">
              All ratings
            </span>
          </div>
        </div>
      </div>
    </div>
  </aside>
);

const DoctorResults = async () => {
  const { data: Doctors, pagination: Paginations } = await doctorsData();
  const totalDoctors = Paginations?.totalDoctors ?? Doctors.length;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-600">
          <span className="font-semibold text-teal-700">{totalDoctors}</span>
          doctors found
        </p>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span>Sort by:</span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700">
            Recommended
            <ChevronDownIcon className="size-3.5" />
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Doctors.map((doctor) => (
          <DoctorCard doctor={doctor} key={doctor._id} />
        ))}
      </div>
    </>
  );
};

const DoctorPage = async () => {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8">
          <h1 className="max-w-3xl text-[28px] font-bold leading-tight tracking-tight text-zinc-900 sm:text-3xl lg:text-[34px]">
            Compare specialists, experience, hospitals, and availability across
            Bangladesh.
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Browse verified doctors and find the right care for you.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[244px_minmax(0,1fr)] lg:gap-8">
          <FilterPanel />

          <div>
            <Suspense
              fallback={
                <div className="flex min-h-64 items-center justify-center">
                  <span className="loading loading-bars loading-xl"></span>
                </div>
              }
            >
              <DoctorResults />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DoctorPage;
