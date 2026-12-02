"use client";

import { useSession } from "@/lib/auth-client";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

type IconProps = { className?: string };

const BuildingIcon = ({ className }: IconProps) => (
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
    <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
    <path d="M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4" />
  </svg>
);

const ChevronDownIcon = ({ className }: IconProps) => (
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

const CheckIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2.4"
    viewBox="0 0 24 24"
  >
    <path d="m5 12 5 5L19 7" />
  </svg>
);

const AlertIcon = ({ className }: IconProps) => (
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
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4.5M12 16h.01" />
  </svg>
);

const XIcon = ({ className }: IconProps) => (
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
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

const SearchIcon = ({ className }: IconProps) => (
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
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const RefreshIcon = ({ className }: IconProps) => (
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
    <path d="M20 11a8 8 0 1 0-2.3 5.7" />
    <path d="M20 4v7h-7" />
  </svg>
);

const ExternalLinkIcon = ({ className }: IconProps) => (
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
    <path d="M14 4h6v6" />
    <path d="m20 4-10 10" />
    <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

const HOSPITAL_REGISTRATIONS_ENDPOINT = `${
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000"
}/hospitals-registration`;

type HospitalRegistrationStatus = "pending" | "approved" | "rejected";

type ReviewAction = "approved" | "rejected";

type HospitalRegistrationDocuments = {
  hospitalLicenseUrl?: string;
  registrationCertificateUrl?: string;
  tradeLicenseUrl?: string;
  supportingDocumentUrls?: string[];
};

type HospitalRegistration = {
  _id: string;
  userId?: string;
  hospitalId?: string;
  hospitalName?: string;
  hospitalType?: string;
  hospitalRegistrationNumber?: string;
  establishedYear?: number | string;
  officialEmail?: string;
  officialContactNumber?: string;
  websiteUrl?: string;
  logoUrl?: string;
  division?: string;
  district?: string;
  upazila?: string;
  fullAddress?: string;
  postalCode?: string;
  googleMapsLocation?: string;
  facilities?: string[];
  representativeFullName?: string;
  representativeDesignation?: string;
  representativeEmail?: string;
  representativeContactNumber?: string;
  representativeNid?: string;
  documents?: HospitalRegistrationDocuments;
  status?: string;
  createdAt?: string;
  reviewedAt?: string;
  reviewedBy?: string | null;
};

type HospitalRegistrationsResponse = {
  success?: boolean;
  message?: string;
  data?: HospitalRegistration[];
};

type HospitalRegistrationUpdateResponse = {
  success?: boolean;
  message?: string;
  data?: HospitalRegistration;
};

type RegistrationStatusFilter = "all" | HospitalRegistrationStatus;

type StatusMessage = {
  type: "error" | "success";
  text: string;
};

const registrationStatusFilters: {
  value: RegistrationStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const getRegistrationStatus = (
  registration: HospitalRegistration,
): HospitalRegistrationStatus => {
  const status = registration.status?.toLowerCase();

  if (status === "approved" || status === "rejected") {
    return status;
  }

  return "pending";
};

const formatRegistrationDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const RegistrationStatusBadge = ({
  status,
}: {
  status: HospitalRegistrationStatus;
}) => {
  const styles: Record<HospitalRegistrationStatus, string> = {
    pending: "border-amber-200 bg-amber-50 text-amber-700",
    approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
    rejected: "border-red-200 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${styles[status]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};

const RegistrationDetail = ({
  label,
  value,
}: {
  label: string;
  value?: ReactNode;
}) => (
  <div className="min-w-0">
    <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
      {label}
    </dt>
    <dd className="mt-0.5 break-words text-xs leading-relaxed text-zinc-700">
      {value === undefined || value === null || value === "" ? "—" : value}
    </dd>
  </div>
);

const RegistrationExternalLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <a
    className="inline-flex items-center gap-1 break-all font-medium text-teal-700 underline decoration-teal-200 underline-offset-2 hover:text-[#0a7362]"
    href={href}
    rel="noreferrer"
    target="_blank"
  >
    {children}
    <ExternalLinkIcon className="size-3 shrink-0" />
  </a>
);

const RegistrationDocumentLink = ({
  href,
  label,
}: {
  href?: string;
  label: string;
}) => (
  <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2">
    <span className="min-w-0 truncate text-xs text-zinc-600">{label}</span>
    {href ? (
      <a
        className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-[#0a7362]"
        href={href}
        rel="noreferrer"
        target="_blank"
      >
        Open
        <ExternalLinkIcon className="size-3" />
      </a>
    ) : (
      <span className="shrink-0 text-[10px] text-zinc-400">Not uploaded</span>
    )}
  </div>
);

const HospitalRegistrationCard = ({
  registration,
  reviewing,
  onReview,
}: {
  registration: HospitalRegistration;
  reviewing: { id: string; status: ReviewAction } | null;
  onReview: (registration: HospitalRegistration, status: ReviewAction) => void;
}) => {
  const status = getRegistrationStatus(registration);
  const isUpdating = reviewing?.id === registration._id;
  const location = [
    registration.upazila,
    registration.district,
    registration.division,
  ]
    .filter(Boolean)
    .join(", ");
  const facilities = registration.facilities ?? [];
  const documents = registration.documents;
  const supportingDocuments = documents?.supportingDocumentUrls ?? [];

  return (
    <article className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3">
          <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50 text-zinc-400">
            {registration.logoUrl ? (
              <Image
                alt={`${registration.hospitalName ?? "Hospital"} logo`}
                className="object-cover"
                fill
                sizes="48px"
                src={registration.logoUrl}
              />
            ) : (
              <BuildingIcon className="size-5" />
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="min-w-0 truncate text-sm font-semibold text-zinc-900">
                {registration.hospitalName || "Unnamed hospital"}
              </h3>
              <RegistrationStatusBadge status={status} />
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              {registration.hospitalType || "Hospital type not provided"}
              <span aria-hidden="true"> · </span>
              {registration.hospitalRegistrationNumber ||
                "No registration number"}
            </p>
            <p className="mt-1 truncate text-[11px] text-zinc-400">
              {registration.hospitalId
                ? `Hospital ID: ${registration.hospitalId}`
                : `Record ID: ${registration._id}`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {status !== "approved" ? (
            <button
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0d8a76] px-3 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={Boolean(reviewing)}
              onClick={() => onReview(registration, "approved")}
              type="button"
            >
              <CheckIcon className="size-3.5" />
              {isUpdating && reviewing?.status === "approved"
                ? "Approving..."
                : "Approve"}
            </button>
          ) : null}

          {status !== "rejected" ? (
            <button
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={Boolean(reviewing)}
              onClick={() => onReview(registration, "rejected")}
              type="button"
            >
              <XIcon className="size-3.5" />
              {isUpdating && reviewing?.status === "rejected"
                ? "Rejecting..."
                : "Reject"}
            </button>
          ) : null}
        </div>
      </div>

      <dl className="grid gap-3 border-t border-zinc-100 bg-zinc-50/70 px-4 py-3 sm:grid-cols-3">
        <RegistrationDetail label="Location" value={location || undefined} />
        <RegistrationDetail
          label="Official email"
          value={registration.officialEmail}
        />
        <RegistrationDetail
          label="Official phone"
          value={registration.officialContactNumber}
        />
      </dl>

      <details className="group border-t border-zinc-100">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-medium text-teal-800 transition-colors hover:bg-[#f5fbf9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600/30 [&::-webkit-details-marker]:hidden">
          <span>View full registration data</span>
          <ChevronDownIcon className="size-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>

        <div className="space-y-5 border-t border-zinc-100 p-4">
          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
              Hospital details
            </h4>
            <dl className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <RegistrationDetail
                label="Hospital ID"
                value={registration.hospitalId}
              />
              <RegistrationDetail
                label="Database ID"
                value={registration._id}
              />
              <RegistrationDetail
                label="User ID"
                value={registration.userId}
              />
              <RegistrationDetail
                label="Established year"
                value={registration.establishedYear}
              />
              <RegistrationDetail
                label="Postal code"
                value={registration.postalCode}
              />
              <RegistrationDetail
                label="Submitted"
                value={formatRegistrationDate(registration.createdAt)}
              />
              <RegistrationDetail
                label="Reviewed"
                value={formatRegistrationDate(registration.reviewedAt)}
              />
              <RegistrationDetail
                label="Reviewed by"
                value={registration.reviewedBy}
              />
              <RegistrationDetail
                label="Full address"
                value={registration.fullAddress}
              />
              <RegistrationDetail
                label="Google Maps"
                value={
                  registration.googleMapsLocation ? (
                    <RegistrationExternalLink
                      href={registration.googleMapsLocation}
                    >
                      Open location
                    </RegistrationExternalLink>
                  ) : undefined
                }
              />
            </dl>
          </section>

          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
              Contact and links
            </h4>
            <dl className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <RegistrationDetail
                label="Official email"
                value={
                  registration.officialEmail ? (
                    <a
                      className="break-all font-medium text-teal-700 hover:text-[#0a7362]"
                      href={`mailto:${registration.officialEmail}`}
                    >
                      {registration.officialEmail}
                    </a>
                  ) : undefined
                }
              />
              <RegistrationDetail
                label="Official phone"
                value={
                  registration.officialContactNumber ? (
                    <a
                      className="font-medium text-teal-700 hover:text-[#0a7362]"
                      href={`tel:${registration.officialContactNumber}`}
                    >
                      {registration.officialContactNumber}
                    </a>
                  ) : undefined
                }
              />
              <RegistrationDetail
                label="Website"
                value={
                  registration.websiteUrl ? (
                    <RegistrationExternalLink href={registration.websiteUrl}>
                      {registration.websiteUrl}
                    </RegistrationExternalLink>
                  ) : undefined
                }
              />
            </dl>
          </section>

          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
              Representative
            </h4>
            <dl className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <RegistrationDetail
                label="Full name"
                value={registration.representativeFullName}
              />
              <RegistrationDetail
                label="Designation"
                value={registration.representativeDesignation}
              />
              <RegistrationDetail
                label="Email"
                value={registration.representativeEmail}
              />
              <RegistrationDetail
                label="Contact number"
                value={registration.representativeContactNumber}
              />
              <RegistrationDetail
                label="NID"
                value={registration.representativeNid}
              />
            </dl>
          </section>

          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
              Facilities
            </h4>
            {facilities.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {facilities.map((facility) => (
                  <li
                    className="rounded-full border border-teal-100 bg-[#e8f5f1] px-2.5 py-1 text-[11px] font-medium text-teal-800"
                    key={facility}
                  >
                    {facility}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-zinc-400">
                No facilities recorded.
              </p>
            )}
          </section>

          <section>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
              Documents
            </h4>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <RegistrationDocumentLink
                href={documents?.hospitalLicenseUrl}
                label="Hospital license"
              />
              <RegistrationDocumentLink
                href={documents?.registrationCertificateUrl}
                label="Registration certificate"
              />
              <RegistrationDocumentLink
                href={documents?.tradeLicenseUrl}
                label="Trade license"
              />
              {supportingDocuments.map((document, index) => (
                <RegistrationDocumentLink
                  href={document}
                  key={`${registration._id}-supporting-${index}`}
                  label={`Supporting document ${index + 1}`}
                />
              ))}
            </div>
          </section>
        </div>
      </details>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/* List                                                                */
/* ------------------------------------------------------------------ */

const HospitalRegistrationList = () => {
  const [hospitalRegistrations, setHospitalRegistrations] = useState<
    HospitalRegistration[]
  >([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [registrationsError, setRegistrationsError] = useState("");
  const [registrationRefreshKey, setRegistrationRefreshKey] = useState(0);
  const [registrationQuery, setRegistrationQuery] = useState("");
  const [registrationStatusFilter, setRegistrationStatusFilter] =
    useState<RegistrationStatusFilter>("all");
  const [reviewing, setReviewing] = useState<{
    id: string;
    status: ReviewAction;
  } | null>(null);
  const [reviewMessage, setReviewMessage] = useState<StatusMessage | null>(
    null,
  );

  const { data: session } = useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    const loadRegistrations = async () => {
      setRegistrationsLoading(true);
      setRegistrationsError("");

      try {
        const response = await fetch(HOSPITAL_REGISTRATIONS_ENDPOINT, {
          signal: controller.signal,
        });
        const result = (await response
          .json()
          .catch(() => null)) as HospitalRegistrationsResponse | null;

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Could not load hospital registrations.",
          );
        }

        if (isCurrent) {
          setHospitalRegistrations(result.data ?? []);
        }
      } catch (error) {
        if (
          !isCurrent ||
          (error as { name?: string })?.name === "AbortError"
        ) {
          return;
        }

        setRegistrationsError(
          error instanceof Error
            ? error.message
            : "Could not load hospital registrations.",
        );
      } finally {
        if (isCurrent) {
          setRegistrationsLoading(false);
        }
      }
    };

    void loadRegistrations();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [registrationRefreshKey]);

  const registrationCounts: Record<RegistrationStatusFilter, number> = {
    all: hospitalRegistrations.length,
    pending: hospitalRegistrations.filter(
      (registration) => getRegistrationStatus(registration) === "pending",
    ).length,
    approved: hospitalRegistrations.filter(
      (registration) => getRegistrationStatus(registration) === "approved",
    ).length,
    rejected: hospitalRegistrations.filter(
      (registration) => getRegistrationStatus(registration) === "rejected",
    ).length,
  };

  const normalizedRegistrationQuery = registrationQuery.trim().toLowerCase();
  const filteredRegistrations = hospitalRegistrations.filter(
    (registration) => {
      const status = getRegistrationStatus(registration);

      if (
        registrationStatusFilter !== "all" &&
        status !== registrationStatusFilter
      ) {
        return false;
      }

      if (!normalizedRegistrationQuery) return true;

      return [
        registration.hospitalName,
        registration.hospitalRegistrationNumber,
        registration.hospitalId,
        registration.officialEmail,
        registration.district,
        registration.division,
        registration.representativeFullName,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(normalizedRegistrationQuery),
        );
    },
  );

  const handleReviewRegistration = async (
    registration: HospitalRegistration,
    nextStatus: ReviewAction,
  ) => {
    if (reviewing) return;

    setReviewing({ id: registration._id, status: nextStatus });
    setReviewMessage(null);

    try {
      const response = await fetch(
        `${HOSPITAL_REGISTRATIONS_ENDPOINT}/${registration._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: nextStatus,
            reviewedBy: userId ?? null,
            actorName: session?.user?.name ?? "Administrator",
            actorRole: session?.user?.role ?? "admin",
          }),
        },
      );
      const result = (await response
        .json()
        .catch(() => null)) as HospitalRegistrationUpdateResponse | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Could not update the hospital registration.",
        );
      }

      setHospitalRegistrations((current) =>
        current.map((item) =>
          item._id === registration._id
            ? {
                ...item,
                ...(result.data ?? {}),
                status: nextStatus,
              }
            : item,
        ),
      );
      setReviewMessage({
        type: "success",
        text: result.message || `Hospital registration ${nextStatus}.`,
      });
    } catch (error) {
      console.error("Hospital registration review failed:", error);
      setReviewMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not update the hospital registration.",
      });
    } finally {
      setReviewing(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          aria-label="Filter hospital registrations by status"
          className="flex flex-wrap gap-2"
          role="group"
        >
          {registrationStatusFilters.map((filter) => {
            const isActive = registrationStatusFilter === filter.value;

            return (
              <button
                aria-pressed={isActive}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-teal-600 bg-[#e8f5f1] text-teal-800"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-teal-200 hover:text-teal-800"
                }`}
                key={filter.value}
                onClick={() => setRegistrationStatusFilter(filter.value)}
                type="button"
              >
                {filter.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    isActive
                      ? "bg-teal-700 text-white"
                      : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  {registrationCounts[filter.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            aria-label="Search hospital registrations"
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-600/20"
            onChange={(event) => setRegistrationQuery(event.target.value)}
            placeholder="Search hospital, registration no., district, or email"
            type="search"
            value={registrationQuery}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-zinc-500">
          {registrationsLoading
            ? "Loading hospital registrations..."
            : `Showing ${filteredRegistrations.length} of ${hospitalRegistrations.length} registrations`}
        </p>

        <button
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-teal-200 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={registrationsLoading}
          onClick={() => setRegistrationRefreshKey((current) => current + 1)}
          type="button"
        >
          <RefreshIcon
            className={`size-3.5 ${
              registrationsLoading ? "animate-spin" : ""
            }`}
          />
          {registrationsLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {reviewMessage ? (
        <div
          className={`mt-3 flex items-start gap-2.5 rounded-xl border px-4 py-3 ${
            reviewMessage.type === "error"
              ? "border-red-200 bg-red-50"
              : "border-teal-200 bg-[#e8f5f1]"
          }`}
          role={reviewMessage.type === "error" ? "alert" : "status"}
        >
          {reviewMessage.type === "error" ? (
            <AlertIcon className="mt-0.5 size-4 shrink-0 text-red-600" />
          ) : (
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-teal-700" />
          )}
          <p
            className={`text-xs font-medium leading-relaxed ${
              reviewMessage.type === "error"
                ? "text-red-700"
                : "text-teal-900"
            }`}
          >
            {reviewMessage.text}
          </p>
        </div>
      ) : null}

      {registrationsLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading hospital registrations"
          className="mt-3 space-y-3"
        >
          {[0, 1, 2].map((item) => (
            <div
              className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-zinc-50"
              key={item}
            />
          ))}
        </div>
      ) : registrationsError ? (
        <div
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          role="alert"
        >
          <div className="flex items-start gap-2.5">
            <AlertIcon className="mt-0.5 size-4 shrink-0 text-red-600" />
            <div>
              <p className="text-xs font-medium leading-relaxed text-red-700">
                {registrationsError}
              </p>
              <button
                className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 text-[11px] font-medium text-red-700 transition-colors hover:bg-red-100"
                onClick={() =>
                  setRegistrationRefreshKey((current) => current + 1)
                }
                type="button"
              >
                <RefreshIcon className="size-3" />
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : hospitalRegistrations.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 px-4 py-8 text-center">
          <BuildingIcon className="mx-auto size-6 text-zinc-300" />
          <p className="mt-2 text-sm font-medium text-zinc-700">
            No hospital registrations yet
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">
            New submissions will appear here for review.
          </p>
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 px-4 py-8 text-center">
          <SearchIcon className="mx-auto size-6 text-zinc-300" />
          <p className="mt-2 text-sm font-medium text-zinc-700">
            No registrations match your filters
          </p>
          <button
            className="mt-2 text-xs font-medium text-teal-700 underline decoration-teal-200 underline-offset-2 hover:text-[#0a7362]"
            onClick={() => {
              setRegistrationQuery("");
              setRegistrationStatusFilter("all");
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {filteredRegistrations.map((registration) => (
            <HospitalRegistrationCard
              key={registration._id}
              onReview={handleReviewRegistration}
              registration={registration}
              reviewing={reviewing}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HospitalRegistrationList;
