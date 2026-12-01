import HospitalRegistrationList from "@/app/Components/Admin/HospitalRegistrationList";

const HospitalApplication = () => {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Hospital Registrations
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Review every submitted hospital, open the uploaded documents, and
            approve or reject registration data.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
        <HospitalRegistrationList />
      </div>
    </section>
  );
};

export default HospitalApplication;
