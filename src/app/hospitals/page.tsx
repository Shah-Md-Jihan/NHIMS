import { Suspense } from "react";
import HospitalDirectory from "@/app/Components/HospitalDirectory";
import { HospitalType } from "@/app/Components/Type/type";

interface HospitalsResponse {
  success?: boolean;
  message?: string;
  data?: HospitalType[];
}

const getHospitals = async (): Promise<HospitalType[]> => {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000";
    const response = await fetch(`${baseUrl}/hospitals`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) return [];

    const result = (await response.json()) as HospitalsResponse;

    return Array.isArray(result.data) ? result.data : [];
  } catch (error) {
    console.error("Could not load hospitals:", error);
    return [];
  }
};

const HospitalResults = async () => {
  const hospitals = await getHospitals();

  return <HospitalDirectory hospitals={hospitals} />;
};

const HospitalDirectorySkeleton = () => (
  <div aria-busy="true" aria-label="Loading hospitals">
    <div className="h-[68px] animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
    <div className="mt-6 h-4 w-52 animate-pulse rounded bg-zinc-100" />
    <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          className="h-[380px] animate-pulse rounded-2xl border border-zinc-200/80 bg-zinc-50"
          key={item}
        />
      ))}
    </div>
  </div>
);

const HospitalPage = () => {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            National institution directory
          </p>
          <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-zinc-900 sm:text-4xl lg:text-[40px]">
            Hospitals Across Bangladesh
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-500 sm:text-base">
            Explore connected hospitals, departments, facilities, and affiliated
            specialists.
          </p>
        </div>

        <div className="mt-7">
          <Suspense fallback={<HospitalDirectorySkeleton />}>
            <HospitalResults />
          </Suspense>
        </div>
      </section>
    </div>
  );
};

export default HospitalPage;
