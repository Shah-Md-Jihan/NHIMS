"use client";

import Link from "next/link";

export const HospitalPageSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Loading hospital workspace"
    className="space-y-6"
  >
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          className="h-24 animate-pulse rounded-2xl border border-zinc-200/80 bg-white"
          key={item}
        />
      ))}
    </div>
    <div className="h-72 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
  </div>
);

export const HospitalState = ({
  isPending,
  signedIn,
  error,
  onRetry,
}: {
  isPending: boolean;
  signedIn: boolean;
  error: string;
  onRetry?: () => void;
}) => {
  if (isPending) return <HospitalPageSkeleton />;

  if (!signedIn) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-zinc-700">
          Sign in with your hospital account to open this workspace.
        </p>
        <Link
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362]"
          href="/sign-in"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-center">
      <p className="text-sm font-medium text-amber-900">
        {error || "No hospital registration is linked to this account."}
      </p>
      <p className="mt-1 text-xs text-amber-800">
        A hospital workspace becomes available after an admin approves the
        registration.
      </p>
      {onRetry ? (
        <button
          className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-4 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
};
