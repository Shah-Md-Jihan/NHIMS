"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import {
  HospitalPageSkeleton,
  HospitalState,
} from "@/app/Components/Hospital/HospitalState";
import { useHospitalWorkspace } from "@/app/Components/Hospital/useHospitalWorkspace";
import { formatDate } from "@/app/Components/Hospital/workspace";
import { signOut } from "@/lib/auth-client";

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
    <dt className="text-sm font-medium text-zinc-500">{label}</dt>
    <dd className="mt-1 break-words text-sm text-zinc-900 sm:col-span-2 sm:mt-0">
      {value || "—"}
    </dd>
  </div>
);

const HospitalProfilePage = () => {
  const { session, isPending, data, loading, error, refresh } =
    useHospitalWorkspace();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  if (isPending || loading) return <HospitalPageSkeleton />;

  if (error || !data) {
    return (
      <HospitalState
        error={error}
        isPending={false}
        onRetry={refresh}
        signedIn={Boolean(session?.user)}
      />
    );
  }

  const { hospital } = data;
  const user = session?.user;
  const documents = hospital.documents;
  const facilities = hospital.facilities ?? [];

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.push("/sign-in");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Hospital workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Hospital Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          The registration details reviewed and approved by the NHIMS admin
          team.
        </p>
      </div>

      <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-zinc-900">
                {hospital.hospitalName || "Unnamed hospital"}
              </h2>
              <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                {hospital.status === "approved" ? "Approved" : "Registered"}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {hospital.hospitalType || "Hospital"}
              {hospital.hospitalId ? ` · ${hospital.hospitalId}` : ""}
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Signed in as {user?.name || "Hospital admin"}
              {user?.email ? ` · ${user.email}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              href="/dashboard/hospital"
            >
              Back to overview
            </Link>
            <button
              className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={signingOut}
              onClick={handleSignOut}
              type="button"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-zinc-900">
                Hospital information
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Registration and contact details.
              </p>
            </div>
            <dl className="divide-y divide-zinc-100 px-5 sm:px-6">
              <InfoRow label="Hospital name" value={hospital.hospitalName} />
              <InfoRow label="Hospital type" value={hospital.hospitalType} />
              <InfoRow
                label="Registration number"
                value={hospital.hospitalRegistrationNumber}
              />
              <InfoRow
                label="Established"
                value={hospital.establishedYear}
              />
              <InfoRow label="Official email" value={hospital.officialEmail} />
              <InfoRow
                label="Official phone"
                value={hospital.officialContactNumber}
              />
              <InfoRow label="Website" value={hospital.websiteUrl} />
              <InfoRow label="Division" value={hospital.division} />
              <InfoRow label="District" value={hospital.district} />
              <InfoRow label="Upazila" value={hospital.upazila} />
              <InfoRow label="Full address" value={hospital.fullAddress} />
              <InfoRow label="Postal code" value={hospital.postalCode} />
              <InfoRow label="Approved on" value={formatDate(hospital.reviewedAt)} />
            </dl>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-zinc-900">
                Representative
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                The person who submitted the registration.
              </p>
            </div>
            <dl className="divide-y divide-zinc-100 px-5 sm:px-6">
              <InfoRow
                label="Full name"
                value={hospital.representativeFullName}
              />
              <InfoRow
                label="Designation"
                value={hospital.representativeDesignation}
              />
              <InfoRow label="Email" value={hospital.representativeEmail} />
              <InfoRow
                label="Contact number"
                value={hospital.representativeContactNumber}
              />
              <InfoRow label="NID" value={hospital.representativeNid} />
            </dl>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="border-b border-zinc-100 px-5 py-4">
              <h2 className="text-base font-semibold text-zinc-900">
                Facilities
              </h2>
            </div>
            <div className="p-5">
              {facilities.length === 0 ? (
                <p className="text-sm text-zinc-500">No facilities recorded.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {facilities.map((facility) => (
                    <li
                      className="rounded-full border border-teal-100 bg-[#e8f5f1] px-2.5 py-1 text-[11px] font-medium text-teal-800"
                      key={facility}
                    >
                      {facility}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="border-b border-zinc-100 px-5 py-4">
              <h2 className="text-base font-semibold text-zinc-900">
                Documents
              </h2>
            </div>
            <ul className="divide-y divide-zinc-100 px-5">
              {[
                {
                  label: "Hospital license",
                  href: documents?.hospitalLicenseUrl,
                },
                {
                  label: "Registration certificate",
                  href: documents?.registrationCertificateUrl,
                },
                { label: "Trade license", href: documents?.tradeLicenseUrl },
              ].map((document) => (
                <li
                  className="flex items-center justify-between gap-3 py-3"
                  key={document.label}
                >
                  <span className="text-sm text-zinc-600">
                    {document.label}
                  </span>
                  {document.href ? (
                    <a
                      className="text-xs font-medium text-teal-700 underline underline-offset-2"
                      href={document.href}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Open
                    </a>
                  ) : (
                    <span className="text-xs text-zinc-400">Not uploaded</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default HospitalProfilePage;
