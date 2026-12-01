import Image from "next/image";
import Link from "next/link";

const ArrowIcon = ({ className }: { className?: string }) => (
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
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const HeartIcon = ({ className }: { className?: string }) => (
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
    <path d="M19.5 13.6c1.3-1.28 2.5-2.8 2.5-4.8A4.8 4.8 0 0 0 17.2 4c-1.54 0-2.62.44-3.93 1.75L12 7.02l-1.27-1.27C9.42 4.44 8.34 4 6.8 4A4.8 4.8 0 0 0 2 8.8c0 2 1.2 3.52 2.5 4.8L12 21l7.5-7.4Z" />
    <path d="M3.5 12h4l1.4-2.8 2.8 5.6 1.4-2.8h4.1" />
  </svg>
);

const ShieldIcon = ({ className }: { className?: string }) => (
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
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const UsersIcon = ({ className }: { className?: string }) => (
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
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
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
    <rect height="18" rx="2" width="18" x="3" y="4" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const ClipboardIcon = ({ className }: { className?: string }) => (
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
    <rect height="4" rx="1" width="8" x="8" y="2" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M9 12h6M9 16h4" />
  </svg>
);

const CompassIcon = ({ className }: { className?: string }) => (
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
    <circle cx="12" cy="12" r="9" />
    <path d="m16 8-2.4 5.6L8 16l2.4-5.6L16 8Z" />
  </svg>
);

const stats = [
  { value: "01", label: "Connected care platform" },
  { value: "24/7", label: "Access to your health records" },
  { value: "100%", label: "Verified doctor profiles" },
  { value: "64", label: "Districts across Bangladesh" },
] as const;

const features = [
  {
    title: "Find the right doctor",
    description:
      "Search verified specialists by name, hospital, qualification, experience, and consultation charge.",
    icon: CompassIcon,
  },
  {
    title: "Book appointments",
    description:
      "Request a consultation in a few steps and keep your upcoming visits organised in one dashboard.",
    icon: CalendarIcon,
  },
  {
    title: "Keep records together",
    description:
      "Doctors can add tests, reports, and visit notes so every provider sees the same patient history.",
    icon: ClipboardIcon,
  },
  {
    title: "Verified providers",
    description:
      "Doctor applications are reviewed before profiles go live, so patients can choose with confidence.",
    icon: ShieldIcon,
  },
] as const;

const steps = [
  {
    step: "01",
    title: "Create your account",
    description:
      "Sign up as a patient or apply as a doctor. Your role determines the dashboard you see.",
  },
  {
    step: "02",
    title: "Find care or manage patients",
    description:
      "Patients browse verified doctors and book visits. Doctors review requests and patient histories.",
  },
  {
    step: "03",
    title: "Keep the care journey connected",
    description:
      "Appointments, tests, reports, and notes stay attached to the patient's record across visits.",
  },
] as const;

const values = [
  {
    title: "Trust",
    description:
      "Verified profiles, clear information, and records that stay with the patient.",
    icon: ShieldIcon,
  },
  {
    title: "Access",
    description:
      "Care discovery that works for patients in every district, not just the big cities.",
    icon: UsersIcon,
  },
  {
    title: "Coordination",
    description:
      "One shared history so doctors can make decisions with the full picture in front of them.",
    icon: HeartIcon,
  },
] as const;

const AboutPage = () => {
  return (
    <div className="bg-white text-zinc-900">
      <section className="relative overflow-hidden bg-[#0a2f27] text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(38,191,160,0.22),transparent_38%),radial-gradient(circle_at_85%_10%,rgba(13,138,118,0.28),transparent_42%)]"
        />
        <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:px-8 lg:py-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7fd9c6]">
              About NHIMS
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]">
              Healthcare, connected.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#b9d6cf] sm:text-base">
              NHIMS brings patients, doctors, hospitals, and diagnostic centres
              onto one trusted platform. We make it easier to find care, book a
              visit, and keep the full patient story in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#26bfa0] px-5 text-sm font-medium text-[#06241f] transition-colors hover:bg-[#3bd0b2]"
                href="/doctors"
              >
                Find a doctor
                <ArrowIcon className="size-4" />
              </Link>
              <Link
                className="inline-flex h-11 items-center justify-center rounded-lg border border-white/20 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                href="/sign-up"
              >
                Create an account
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-2 shadow-2xl">
              <Image
                alt="A doctor consulting a patient at an NHIMS hospital"
                className="h-full w-full rounded-[22px] object-cover"
                height={540}
                priority
                sizes="(min-width: 1024px) 42vw, 100vw"
                src="/hero.png"
                width={720}
              />
            </div>
            <div className="absolute -bottom-4 left-4 rounded-xl border border-white/10 bg-[#0d3b32] px-4 py-3 shadow-xl sm:left-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7fd9c6]">
                One patient record
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                Shared across every visit
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-px bg-zinc-200 sm:grid-cols-4">
          {stats.map((stat) => (
            <div className="bg-white px-5 py-6 sm:px-6" key={stat.label}>
              <p className="text-2xl font-semibold tracking-tight text-teal-700 sm:text-[26px]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500 sm:text-[13px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-7 sm:p-9">
            <span className="flex size-11 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700">
              <HeartIcon className="size-5" />
            </span>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-zinc-900">
              Our mission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-[15px]">
              Make quality healthcare easier to find and easier to follow. We
              connect patients with verified providers and give care teams a
              shared view of the patient&apos;s history, tests, and reports.
            </p>
          </article>

          <article className="rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-7 sm:p-9">
            <span className="flex size-11 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700">
              <CompassIcon className="size-5" />
            </span>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-zinc-900">
              Our vision
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-[15px]">
              A health system where a patient never has to repeat their story.
              Every visit, test, and report travels with them, and every doctor
              can make decisions with the full picture.
            </p>
          </article>
        </div>
      </section>

      <section className="bg-zinc-50/70 py-14 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
              What we do
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              One platform for the whole care journey
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
              From the first search to the follow-up visit, NHIMS keeps the
              people and information connected.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                  key={feature.title}
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/10">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-zinc-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Built around the patient
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600 sm:text-base">
              The platform adapts to the role you sign in with, while keeping a
              single source of truth for the patient.
            </p>
            <Link
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
              href="/doctors"
            >
              Explore doctors
              <ArrowIcon className="size-4" />
            </Link>
          </div>

          <ol className="space-y-3">
            {steps.map((step) => (
              <li
                className="flex gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                key={step.step}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8f5f1] text-sm font-bold text-teal-700">
                  {step.step}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-zinc-900">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-[#0a2f27] py-14 text-white lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7fd9c6]">
                Our values
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                What we protect
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b9d6cf]">
                Every decision starts with the patient&apos;s safety, privacy,
                and access to care.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {values.map((value) => {
                const Icon = value.icon;

                return (
                  <article
                    className="rounded-2xl border border-white/10 bg-white/5 p-5"
                    key={value.title}
                  >
                    <span className="flex size-10 items-center justify-center rounded-lg bg-[#26bfa0]/15 text-[#7fd9c6]">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-white">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#b9d6cf]">
                      {value.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="overflow-hidden rounded-3xl bg-[#e8f5f1] px-6 py-10 sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div>
            <h2 className="max-w-2xl text-2xl font-bold tracking-tight text-[#0a2f27] sm:text-3xl">
              Ready to take the next step in your care?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#3f6259]">
              Find a verified specialist, or create an account to manage your
              appointments and records in one place.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
              href="/doctors"
            >
              Find a doctor
              <ArrowIcon className="size-4" />
            </Link>
            <Link
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#0d8a76]/25 bg-white px-5 text-sm font-medium text-[#0a2f27] transition-colors hover:bg-white/70"
              href="/sign-up"
            >
              Sign up
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
