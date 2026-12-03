import Link from "next/link";
import Image from "next/image";

export default function RegisterHospitalSection() {
  return (
    <section className="bg-[#f4f7f6] pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl p-8 sm:p-12 lg:p-16 border border-slate-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content Column */}
          <div className="space-y-6">
            <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#0e7490] uppercase block">
              Partner With Us
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              Register Your Hospital on NHIMS Today
            </h2>

            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Expand your reach, streamline patient appointments, and manage
              healthcare records seamlessly. Join our network of verified
              medical institutions and deliver smarter care to thousands of
              patients.
            </p>

            {/* Feature Highlights */}
            <ul className="space-y-3 pt-2 text-slate-700 text-sm sm:text-base">
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#e6f4f1] text-[#0e7490] flex items-center justify-center shrink-0">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="3"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span>
                  Streamlined doctor schedule & appointment management
                </span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#e6f4f1] text-[#0e7490] flex items-center justify-center shrink-0">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="3"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span>
                  Direct access to verified patient digital health records
                </span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#e6f4f1] text-[#0e7490] flex items-center justify-center shrink-0">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="3"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span>
                  Increased visibility for your diagnostics and specialties
                </span>
              </li>
            </ul>

            {/* CTA Button */}
            <div className="pt-4">
              <Link
                href="/hospital-register"
                className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-[#0e7490] hover:bg-[#0c647c] rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98] group"
              >
                Register Your Hospital
                <svg
                  className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Image Column */}
          <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[480px] rounded-2xl overflow-hidden shadow-inner bg-slate-100">
            <Image
              src="/images/hospital.jpg"
              alt="Hospital Registration"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
