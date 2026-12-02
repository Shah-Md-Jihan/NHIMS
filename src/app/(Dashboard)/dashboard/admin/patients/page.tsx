import PatientList from "@/app/Components/Admin/PatientList";
import { PatientType } from "@/app/Components/Type/type";
import React, { Suspense } from "react";
import { connection } from "next/server";

// ১. export const dynamic = "force-dynamic"; কেটে ফেলুন!

const patientsData = async (): Promise<{
  success: boolean;
  data: PatientType[];
}> => {
  // connection() ডাকলে Next.js 16 এই রুটকে বিল্ড টাইমে প্রীরেন্ডার না করে রানটাইম অন-ডিমান্ড প্রীরেন্ডার করবে
  await connection();

  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;

  if (!baseUrl) {
    return { success: false, data: [] };
  }

  try {
    const res = await fetch(`${baseUrl}/patients`, {
      cache: "no-store", // cacheComponents-এর সাথে dynamic fetch নিশ্চিত করার জন্য
    });

    if (!res.ok) {
      return { success: false, data: [] };
    }

    return await res.json();
  } catch (error) {
    console.error("Failed to fetch patients:", error);
    return { success: false, data: [] };
  }
};

const Patients = async () => {
  const { data: patients = [] } = await patientsData();
  const roles = [
    "All Roles",
    ...new Set(patients.map((patient) => patient.role).filter(Boolean)),
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Patients
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage registered patients, review account details, and monitor
            verification status.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-200/80 bg-white px-4 py-2.5 text-sm text-zinc-600 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <span className="font-semibold text-zinc-900">{patients.length}</span>
          <span>Total patients</span>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
          <label className="relative block">
            <span className="sr-only">Search patients</span>
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
              <svg
                aria-hidden="true"
                className="size-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              type="search"
              placeholder="Search by name or email..."
              className="h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-4 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by role</span>
            <select
              defaultValue="All Roles"
              className="h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role === "All Roles"
                    ? role
                    : role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="flex justify-center py-6">
            <span className="loading loading-bars loading-xl"></span>
          </div>
        }
      >
        <PatientList patients={patients} />
      </Suspense>
    </section>
  );
};

export default Patients;
