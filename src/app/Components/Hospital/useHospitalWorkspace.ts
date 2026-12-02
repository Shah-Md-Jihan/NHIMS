"use client";

import { useSession } from "@/lib/auth-client";
import { useEffect, useState } from "react";

import {
  loadHospitalWorkspace,
  type HospitalWorkspaceData,
} from "./workspace";

export const useHospitalWorkspace = () => {
  const { data: session, isPending } = useSession();
  const [data, setData] = useState<HospitalWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const userId = session?.user?.id;

  useEffect(() => {
    if (isPending || !userId) return;

    const controller = new AbortController();
    let isCurrent = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const workspace = await loadHospitalWorkspace(
          userId,
          controller.signal,
        );
        if (isCurrent) setData(workspace);
      } catch (loadError) {
        if (!isCurrent) return;
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your hospital workspace.",
        );
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    void load();

    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [isPending, userId, refreshKey]);

  return {
    session,
    isPending,
    data,
    loading: isPending || (Boolean(userId) && loading),
    error,
    setData,
    refresh: () => setRefreshKey((key) => key + 1),
  };
};
