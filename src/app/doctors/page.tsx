import React, { Suspense } from "react";
import { DoctorType } from "../Components/Type/type";
import DoctorDirectory from "../Components/DoctorDirectory";

interface PaginationType {
  totalDoctors: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

const doctorsData = async (): Promise<{
  success: boolean;
  data: DoctorType[];
  hospitals: string[];
  pagination: PaginationType;
}> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/doctors`);
  return await res.json();
};

const DoctorResults = async () => {
  const {
    data: Doctors,
    pagination: Paginations,
    hospitals: Hospitals,
  } = await doctorsData();

  return (
    <DoctorDirectory
      doctors={Doctors}
      pagination={Paginations}
      hospitals={Hospitals}
    />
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
          <Suspense
            fallback={
              <div className="flex min-h-64 items-center justify-center lg:col-span-2">
                <span className="loading loading-bars loading-xl"></span>
              </div>
            }
          >
            <DoctorResults />
          </Suspense>
        </div>
      </section>
    </div>
  );
};

export default DoctorPage;
