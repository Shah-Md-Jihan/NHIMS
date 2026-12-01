import Link from "next/link";

import ContactForm from "./ContactForm";

const PhoneIcon = ({ className }: { className?: string }) => (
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
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);

const MailIcon = ({ className }: { className?: string }) => (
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
    <rect height="16" rx="2" width="20" x="2" y="4" />
    <path d="m22 7-10 6L2 7" />
  </svg>
);

const PinIcon = ({ className }: { className?: string }) => (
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
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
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
    <path d="M12 7v5l3 2" />
  </svg>
);

const contactCards = [
  {
    title: "Call us",
    lines: ["+880 1700-000000", "Sat–Thu, 9:00 AM – 6:00 PM"],
    href: "tel:+8801700000000",
    icon: PhoneIcon,
  },
  {
    title: "Email us",
    lines: ["support@nhims.com.bd", "We reply within one business day"],
    href: "mailto:support@nhims.com.bd",
    icon: MailIcon,
  },
  {
    title: "Visit us",
    lines: ["Dhaka Medical College Hospital", "Bakshi Bazar, Dhaka 1000"],
    href: "https://maps.google.com/?q=Dhaka+Medical+College+Hospital",
    icon: PinIcon,
  },
  {
    title: "Support hours",
    lines: ["Saturday – Thursday", "9:00 AM – 6:00 PM (BST)"],
    href: null,
    icon: ClockIcon,
  },
] as const;

const faqs = [
  {
    question: "I need help with an existing appointment.",
    answer:
      "Open your dashboard and check the appointment status. If the visit needs to be changed, contact the doctor's chamber directly using the details on their profile.",
  },
  {
    question: "How do I apply to join as a doctor?",
    answer:
      "Create an account, complete the doctor application with your BMDC registration and credentials, and our team will review it before your profile goes live.",
  },
  {
    question: "Who can see my medical records?",
    answer:
      "Records are attached to your patient profile. Doctors you book with can review your history to provide continuity of care.",
  },
] as const;

const ContactPage = () => {
  return (
    <div className="bg-white text-zinc-900">
      <section className="border-b border-zinc-200 bg-[#f4faf8]">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Contact NHIMS
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-4xl lg:text-[44px]">
            We&apos;re here to help you find the right care.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            Questions about an appointment, your account, or partnering with
            NHIMS? Send us a message or reach the team through the details below.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
              href="mailto:support@nhims.com.bd"
            >
              Email support
            </a>
            <Link
              className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              href="/doctors"
            >
              Browse doctors
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactCards.map((card) => {
            const Icon = card.icon;
            const content = (
              <>
                <span className="flex size-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/10">
                  <Icon className="size-5" />
                </span>
                <h2 className="mt-4 text-sm font-semibold text-zinc-900">
                  {card.title}
                </h2>
                {card.lines.map((line) => (
                  <p className="mt-1 text-xs text-zinc-600" key={line}>
                    {line}
                  </p>
                ))}
              </>
            );

            return card.href ? (
              <a
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:border-teal-200 hover:bg-teal-50/30"
                href={card.href}
                key={card.title}
                rel={card.href.startsWith("http") ? "noreferrer" : undefined}
                target={card.href.startsWith("http") ? "_blank" : undefined}
              >
                {content}
              </a>
            ) : (
              <div
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                key={card.title}
              >
                {content}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start">
          <ContactForm />

          <div className="space-y-5">
            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-zinc-900">
                Before you write
              </h2>
              <div className="mt-4 space-y-4">
                {faqs.map((faq) => (
                  <details
                    className="group rounded-xl border border-zinc-200 bg-white px-4 py-3"
                    key={faq.question}
                  >
                    <summary className="cursor-pointer list-none text-sm font-medium text-zinc-800 marker:hidden">
                      <span className="flex items-center justify-between gap-3">
                        {faq.question}
                        <span className="text-zinc-400 transition-transform group-open:rotate-45">
                          +
                        </span>
                      </span>
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-teal-600/15 bg-[#e8f5f1] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[#0a2f27]">
                Emergency care
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#3f6259]">
                This form is not monitored for emergencies. If you or someone
                else is in immediate danger, call{" "}
                <a
                  className="font-semibold text-[#0a2f27] underline underline-offset-2"
                  href="tel:999"
                >
                  999
                </a>{" "}
                or go to the nearest emergency department.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
