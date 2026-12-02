"use client";

import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProfileRedirectPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const role = session?.user?.role;
  const signedIn = Boolean(session?.user);

  useEffect(() => {
    if (isPending) return;

    if (!signedIn) {
      router.replace("/sign-in");
      return;
    }

    if (role === "doctor") {
      router.replace("/dashboard/doctor/profile");
    } else if (role === "hospital") {
      router.replace("/dashboard/hospital/profile");
    } else if (role === "patient") {
      router.replace("/dashboard/patient/profile");
    } else {
      router.replace("/dashboard/admin");
    }
  }, [isPending, role, signedIn, router]);

  return (
    <div className="flex min-h-64 items-center justify-center">
      <span className="loading loading-bars loading-xl" />
    </div>
  );
}
