"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { signOut, useSession } from "@/lib/auth-client";

import { DoctorType } from "../Type/type";

type ProfileVariant = "doctor" | "patient";

interface ProfileViewProps {
  variant: ProfileVariant;
}

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  patient: "Patient",
  hospital: "Hospital Admin",
};

const statusStyles: Record<DoctorType["status"], string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

const statusLabels: Record<DoctorType["status"], string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

const getInitials = (name: string) => {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "U";
};

const formatDate = (value?: string | Date | null) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
    <dt className="text-sm font-medium text-zinc-500">{label}</dt>
    <dd className="mt-1 break-words text-sm text-zinc-900 sm:col-span-2 sm:mt-0">
      {value}
    </dd>
  </div>
);

const CardHeader = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
    <h2 className="text-base font-semibold text-zinc-900">{title}</h2>
    <p className="mt-1 text-sm text-zinc-500">{description}</p>
  </div>
);

const ProfileSkeleton = () => (
  <div className="flex min-h-64 items-center justify-center">
    <span className="loading loading-bars loading-xl" />
  </div>
);

const SignedOutNotice = () => (
  <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
    <p className="text-sm font-medium text-zinc-700">
      You need to sign in to view your profile.
    </p>
    <Link
      className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
      href="/sign-in"
    >
      Sign in
    </Link>
  </div>
);

const QuickActionsCard = () => (
  <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
    <CardHeader
      title="Quick Actions"
      description="Access your health workspace."
    />
    <div className="grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-1">
      <Link
        className="rounded-lg border border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        href="/dashboard/patient/records"
      >
        View Medical Records
      </Link>
      <Link
        className="rounded-lg border border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        href="/dashboard/patient/appointments"
      >
        View Appointments
      </Link>
      <Link
        className="rounded-lg border border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        href="/dashboard/patient/prescriptions"
      >
        View Prescriptions
      </Link>
    </div>
  </section>
);

const DoctorApplicationCard = () => (
  <section className="overflow-hidden rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
    <div className="bg-gradient-to-br from-teal-700 to-teal-600 p-5 text-white sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-100">
        Healthcare Professional
      </p>
      <h3 className="mt-2 text-lg font-semibold">
        Are you a Healthcare Professional?
      </h3>
      <p className="mt-2 text-sm text-teal-50/90">
        Join NHIMS as a verified doctor and help patients access better
        healthcare services.
      </p>
      <Link
        className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-white px-4 text-sm font-medium text-teal-800 hover:bg-teal-50"
        href="/dashboard/doctor-application"
      >
        Register as Doctor
      </Link>
    </div>
  </section>
);

const ProfileView = ({ variant }: ProfileViewProps) => {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [doctor, setDoctor] = useState<DoctorType | null>(null);
  const [doctorLoading, setDoctorLoading] = useState(variant === "doctor");
  const [doctorError, setDoctorError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  const userId = session?.user?.id;
  const role = session?.user?.role;

  useEffect(() => {
    if (variant !== "doctor" || !userId) return;

    const controller = new AbortController();

    const loadDoctor = async () => {
      setDoctorLoading(true);
      setDoctorError("");

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/doctors/user/${encodeURIComponent(userId)}`,
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("Failed to load doctor profile");

        const result = (await response.json()) as {
          success: boolean;
          data: DoctorType | null;
        };

        setDoctor(result.data ?? null);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setDoctorError("Could not load your professional details.");
      } finally {
        if (!controller.signal.aborted) setDoctorLoading(false);
      }
    };

    void loadDoctor();

    return () => controller.abort();
  }, [variant, userId]);

  useEffect(() => {
    if (isPending || !role) return;

    const target =
      role === "doctor"
        ? "/dashboard/doctor/profile"
        : role === "hospital"
          ? "/dashboard/hospital/profile"
          : role === "patient"
            ? "/dashboard/patient/profile"
            : "/dashboard/admin";
    const current =
      variant === "doctor"
        ? "/dashboard/doctor/profile"
        : "/dashboard/patient/profile";

    if (target !== current) router.replace(target);
  }, [isPending, role, variant, router]);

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

  if (isPending) return <ProfileSkeleton />;
  if (!session?.user) return <SignedOutNotice />;

  const user = session.user;

  // The role-specific page is only rendered for its own role; anyone else is
  // sent to the profile that matches their account.
  if (user.role !== variant) return <ProfileSkeleton />;

  const name = user.name?.trim() || "Unnamed user";
  const roleLabel = roleLabels[user.role] ?? "Member";
  const isDoctor = variant === "doctor";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Account
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your personal information and account settings.
        </p>
      </div>

      <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {user.image ? (
              <Image
                alt={name}
                className="size-20 shrink-0 rounded-2xl object-cover ring-1 ring-teal-100 sm:size-24"
                height={96}
                src={user.image}
                unoptimized
                width={96}
              />
            ) : (
              <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-2xl font-bold text-teal-700 ring-1 ring-teal-100 sm:size-24">
                {getInitials(name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-zinc-900">{name}</h2>
                <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-600/20">
                  {roleLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-500">{user.email}</p>
              <p className="mt-1 text-sm text-zinc-500">
                NHIMS User ID:{" "}
                <span className="font-medium text-zinc-700">{user.id}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              type="button"
            >
              Edit Profile
            </button>
            <button
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              type="button"
            >
              Change Password
            </button>
            <button
              className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-zinc-600 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={signingOut}
              onClick={handleSignOut}
              type="button"
            >
              {signingOut ? "Signing out…" : "Logout"}
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <CardHeader
              title="Personal Information"
              description="Your basic account and contact details."
            />
            <dl className="divide-y divide-zinc-100 px-5 sm:px-6">
              <InfoRow label="Full name" value={name} />
              <InfoRow label="Email address" value={user.email} />
              <InfoRow label="Role" value={roleLabel} />
              {user.patientId ? (
                <InfoRow
                  label="Patient ID"
                  value={
                    <span className="break-all font-mono text-xs">
                      {user.patientId}
                    </span>
                  }
                />
              ) : null}
              <InfoRow
                label="Email status"
                value={user.emailVerified ? "Verified" : "Not verified"}
              />
              <InfoRow
                label="Account created"
                value={formatDate(user.createdAt)}
              />
              <InfoRow
                label="Last updated"
                value={formatDate(user.updatedAt)}
              />
              <InfoRow
                label="User ID"
                value={
                  <span className="break-all font-mono text-xs">{user.id}</span>
                }
              />
            </dl>
          </section>

          {isDoctor ? (
            <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <CardHeader
                title="Professional Information"
                description="The doctor record linked to your NHIMS account."
              />
              {doctorLoading ? (
                <div
                  className="flex items-center gap-2 px-5 py-6 text-sm text-teal-700 sm:px-6"
                  role="status"
                >
                  <span className="loading loading-spinner loading-sm" />
                  Loading your professional details…
                </div>
              ) : doctorError ? (
                <p className="px-5 py-6 text-sm text-amber-700 sm:px-6">
                  {doctorError}
                </p>
              ) : doctor ? (
                <dl className="divide-y divide-zinc-100 px-5 sm:px-6">
                  <InfoRow label="Doctor name" value={doctor.fullName} />
                  <InfoRow
                    label="BMDC registration"
                    value={doctor.bmdcRegistrationNumber}
                  />
                  <InfoRow
                    label="Medical qualification"
                    value={doctor.medicalQualification}
                  />
                  <InfoRow
                    label="Specialization"
                    value={doctor.specialization}
                  />
                  <InfoRow
                    label="Years of experience"
                    value={`${doctor.yearsOfExperience} years`}
                  />
                  <InfoRow
                    label="Professional phone"
                    value={doctor.professionalPhoneNumber}
                  />
                  <InfoRow
                    label="Hospital affiliation"
                    value={doctor.currentHospitalAffiliation}
                  />
                  <InfoRow
                    label="Application status"
                    value={
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[doctor.status]}`}
                      >
                        {statusLabels[doctor.status]}
                      </span>
                    }
                  />
                  <InfoRow
                    label="Applied on"
                    value={formatDate(doctor.createAt)}
                  />
                </dl>
              ) : (
                <p className="px-5 py-6 text-sm text-zinc-500 sm:px-6">
                  No professional record is linked to your account yet.
                </p>
              )}
            </section>
          ) : null}
        </div>

        <div className="space-y-6">
          {isDoctor ? (
            <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <CardHeader
                title="Credentials"
                description="Documents submitted with your application."
              />
              <div className="p-5">
                {doctorLoading ? (
                  <div
                    className="flex items-center gap-2 text-sm text-teal-700"
                    role="status"
                  >
                    <span className="loading loading-spinner loading-sm" />
                    Loading documents…
                  </div>
                ) : doctor?.credentialDocuments?.length ? (
                  <div className="grid grid-cols-2 gap-3">
                    {doctor.credentialDocuments.map((url, index) => (
                      <a
                        className="group relative aspect-square overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 ring-teal-600/30 transition hover:border-teal-500 hover:ring-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                        href={url}
                        key={`${url}-${index}`}
                        rel="noreferrer"
                        target="_blank"
                        title={`Open credential document ${index + 1}`}
                      >
                        <Image
                          alt={`Credential document ${index + 1}`}
                          className="object-cover transition duration-200 group-hover:scale-105"
                          fill
                          sizes="(min-width: 1280px) 120px, 45vw"
                          src={url}
                          unoptimized
                        />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500">
                    No credential documents uploaded.
                  </p>
                )}
              </div>
            </section>
          ) : (
            <>
              <QuickActionsCard />
              <DoctorApplicationCard />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
