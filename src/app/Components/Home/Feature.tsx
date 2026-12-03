import React from "react";

const Feature = () => {
  return (
    <section className="bg-[#f4f7f6] py-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#0e7490] uppercase block mb-3">
            ONE CONNECTED JOURNEY
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight mb-4">
            Healthcare made simpler
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
            From finding care to managing your health records, NHIMS keeps every
            step connected.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col justify-between relative min-h-[220px]">
            <div className="flex items-start justify-between mb-8">
              <div className="w-12 h-12 rounded-xl bg-[#e6f4f1] flex items-center justify-center text-[#0e7490]">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>

              <span className="text-5xl font-bold text-slate-200 select-none">
                1
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Find trusted care
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Search verified doctors, hospitals, specialties, and diagnostics
                near you.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col justify-between relative min-h-[220px]">
            <div className="flex items-start justify-between mb-8">
              <div className="w-12 h-12 rounded-xl bg-[#e6f4f1] flex items-center justify-center text-[#0e7490]">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>

              <span className="text-5xl font-bold text-slate-200 select-none">
                2
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Book with confidence
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Choose a provider, hospital, date, and appointment time in a few
                steps.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col justify-between relative min-h-[220px]">
            <div className="flex items-start justify-between mb-8">
              <div className="w-12 h-12 rounded-xl bg-[#e6f4f1] flex items-center justify-center text-[#0e7490]">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>

              <span className="text-5xl font-bold text-slate-200 select-none">
                3
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Keep records connected
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Access prescriptions, reports, and history securely from your
                patient account.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Feature;
