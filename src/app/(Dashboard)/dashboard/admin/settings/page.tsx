"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

interface SystemSettings {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  appointmentSlotMinutes: number;
  maxAdvanceBookingDays: number;
  allowRegistrations: boolean;
  maintenanceMode: boolean;
}

const defaultSettings: SystemSettings = {
  siteName: "NHIMS",
  supportEmail: "support@nhims.gov.bd",
  supportPhone: "16263",
  appointmentSlotMinutes: 30,
  maxAdvanceBookingDays: 14,
  allowRegistrations: true,
  maintenanceMode: false,
};

const inputClassName =
  "h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:bg-zinc-100";

const Toggle = ({
  checked,
  label,
  description,
  onChange,
}: {
  checked: boolean;
  label: string;
  description: string;
  onChange: (value: boolean) => void;
}) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-4 py-3.5">
    <span className="min-w-0">
      <span className="block text-sm font-medium text-zinc-900">{label}</span>
      <span className="mt-0.5 block text-xs leading-relaxed text-zinc-500">
        {description}
      </span>
    </span>
    <span className="relative mt-0.5 inline-flex shrink-0 items-center">
      <input
        checked={checked}
        className="peer sr-only"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span className="h-6 w-11 rounded-full bg-zinc-200 transition-colors peer-checked:bg-teal-600 peer-focus-visible:ring-4 peer-focus-visible:ring-teal-600/20" />
      <span className="absolute left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
    </span>
  </label>
);

const PageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading settings" className="space-y-6">
    <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
    <div className="h-96 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
  </div>
);

const AdminSettingsPage = () => {
  const { data: session } = useSession();
  const [form, setForm] = useState<SystemSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE_URL}/admin/settings`, {
          signal: controller.signal,
        });
        const result = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          data?: Partial<SystemSettings>;
        } | null;

        if (!response.ok || !result?.success) {
          throw new Error(result?.message || "Could not load settings.");
        }

        setForm({ ...defaultSettings, ...(result.data ?? {}) });
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load settings.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [refreshKey]);

  const update = <Key extends keyof SystemSettings>(
    key: Key,
    value: SystemSettings[Key],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          actorId: session?.user?.id ?? null,
          actorName: session?.user?.name ?? "Administrator",
          actorRole: session?.user?.role ?? "admin",
          updatedBy: session?.user?.id ?? null,
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: Partial<SystemSettings>;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Could not save the settings.");
      }

      setForm({ ...defaultSettings, ...(result.data ?? {}) });
      toast.success(result.message || "Settings saved.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Could not save the settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <p>{error}</p>
        <button
          className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-3 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100"
          onClick={() => setRefreshKey((current) => current + 1)}
          type="button"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Administration
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          System Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Platform-wide defaults for appointments, support, and registration.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              General information
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              How the platform identifies itself and where patients can reach
              support.
            </p>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Platform name
              </span>
              <input
                className={inputClassName}
                disabled={saving}
                onChange={(event) => update("siteName", event.target.value)}
                required
                value={form.siteName}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Support email
              </span>
              <input
                className={inputClassName}
                disabled={saving}
                onChange={(event) => update("supportEmail", event.target.value)}
                type="email"
                value={form.supportEmail}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Support phone
              </span>
              <input
                className={inputClassName}
                disabled={saving}
                onChange={(event) => update("supportPhone", event.target.value)}
                type="tel"
                value={form.supportPhone}
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              Appointment rules
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Controls the booking window and consultation length shown to
              patients.
            </p>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Consultation slot (minutes)
              </span>
              <input
                className={inputClassName}
                disabled={saving}
                max={120}
                min={5}
                onChange={(event) =>
                  update("appointmentSlotMinutes", Number(event.target.value))
                }
                type="number"
                value={form.appointmentSlotMinutes}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-[13px] font-medium text-zinc-700">
                Maximum advance booking (days)
              </span>
              <input
                className={inputClassName}
                disabled={saving}
                max={365}
                min={1}
                onChange={(event) =>
                  update("maxAdvanceBookingDays", Number(event.target.value))
                }
                type="number"
                value={form.maxAdvanceBookingDays}
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              Access control
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Switch registration or take the platform offline for
              maintenance.
            </p>
          </div>

          <div className="grid gap-3 p-5 sm:p-6">
            <Toggle
              checked={form.allowRegistrations}
              description="Allow new patients, doctors, and hospitals to create accounts."
              label="Open registrations"
              onChange={(value) => update("allowRegistrations", value)}
            />
            <Toggle
              checked={form.maintenanceMode}
              description="Show a maintenance notice instead of the public booking flow."
              label="Maintenance mode"
              onChange={(value) => update("maintenanceMode", value)}
            />
          </div>
        </section>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={saving}
            onClick={() => setForm(defaultSettings)}
            type="button"
          >
            Reset to defaults
          </button>
          <button
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={saving}
            type="submit"
          >
            {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsPage;
