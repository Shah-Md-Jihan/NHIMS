"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import { DoctorType } from "@/app/Components/Type/type";
import { ReportLink } from "@/app/Components/Reports/ReportLink";
import { useSession } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BookingStatus = "pending" | "approved" | "rejected";

interface MedicalTest {
  _id?: string;
  name: string;
  result?: string;
  reportUrl?: string;
  addedBy?: {
    doctorId?: string | null;
    doctorName?: string;
  };
  createdAt?: string;
}

interface MedicalField {
  _id?: string;
  label: string;
  value?: string;
  addedBy?: {
    doctorId?: string | null;
    doctorName?: string;
  };
  createdAt?: string;
}

interface BookingMedical {
  currentSituation?: string;
  tests?: MedicalTest[];
  customFields?: MedicalField[];
  updatedAt?: string;
}

interface BookingType {
  _id: string;
  doctorId: string;
  patient?: string;
  patientPhone?: string;
  patientAge?: string;
  gender?: string;
  notes?: string;
  date?: string;
  time?: string;
  bookingDate?: string;
  status?: BookingStatus;
  medical?: BookingMedical;
  createdAt?: string;
  updatedAt?: string;
}

interface PatientUser {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
}

interface DoctorSummary {
  _id: string;
  fullName?: string;
  specialization?: string;
}

interface PatientSummary {
  patientId: string;
  name: string;
  email?: string;
  image?: string;
  phone?: string;
  visits: number;
  latestDate: string;
}

interface CustomFieldInput {
  id: string;
  label: string;
  value: string;
}

const statusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

const statusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const formatDateTime = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const formatVisitLabel = (booking: BookingType) => {
  if (booking.bookingDate) return formatDateTime(booking.bookingDate);
  if (booking.date) {
    return `${booking.date}${booking.time ? ` · ${booking.time}` : ""}`;
  }

  return "Visit";
};

const getInitials = (name: string) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "P";
};

const capitalize = (value?: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "—";

// Test reports are uploaded straight from the browser to a third-party host;
// only the returned URL is stored in MongoDB. Catbox is preferred because it
// serves the PDF inline, so the browser can open it instead of downloading it.
const uploadPdfReport = async (file: File): Promise<string> => {
  try {
    const body = new FormData();
    body.append("reqtype", "fileupload");
    body.append("fileToUpload", file);

    const response = await fetch("https://catbox.moe/user/api.php", {
      method: "POST",
      body,
    });

    const url = response.ok ? (await response.text()).trim() : "";

    if (/^https?:\/\//.test(url)) {
      return url;
    }
  } catch {
    // Fall through to the secondary host.
  }

  const fallbackBody = new FormData();
  fallbackBody.append("file", file);

  const fallback = await fetch("https://tmpfiles.org/api/v1/upload", {
    method: "POST",
    body: fallbackBody,
  });

  if (fallback.ok) {
    const result = (await fallback.json()) as {
      data?: { url?: string };
    };
    const url = result?.data?.url;

    if (typeof url === "string" && url.startsWith("http")) {
      return url.replace("tmpfiles.org/", "tmpfiles.org/dl/");
    }
  }

  throw new Error("Could not upload the PDF report. Please try again.");
};

const PageSkeleton = () => (
  <div className="flex min-h-64 items-center justify-center">
    <span className="loading loading-bars loading-xl" />
  </div>
);

const MedicalRecordForm = ({
  booking,
  doctor,
  onSaved,
}: {
  booking: BookingType;
  doctor: DoctorType;
  onSaved: (booking: BookingType) => void;
}) => {
  const [currentSituation, setCurrentSituation] = useState(
    booking.medical?.currentSituation ?? "",
  );
  const [testName, setTestName] = useState("");
  const [testResult, setTestResult] = useState("");
  const [testReportUrl, setTestReportUrl] = useState("");
  const [uploadingReport, setUploadingReport] = useState(false);
  const [customFields, setCustomFields] = useState<CustomFieldInput[]>([
    { id: "initial", label: "", value: "" },
  ]);
  const [saving, setSaving] = useState(false);

  const handleReportUpload = async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      toast.error("Only PDF files are allowed for test reports.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("The PDF must be 10 MB or smaller.");
      return;
    }

    setUploadingReport(true);

    try {
      const url = await uploadPdfReport(file);
      setTestReportUrl(url);
      toast.success("Test report uploaded.");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "Could not upload the test report.",
      );
    } finally {
      setUploadingReport(false);
    }
  };

  const updateField = (
    id: string,
    key: "label" | "value",
    value: string,
  ) => {
    setCustomFields((current) =>
      current.map((field) => (field.id === id ? { ...field, [key]: value } : field)),
    );
  };

  const addField = () => {
    setCustomFields((current) => [
      ...current,
      { id: crypto.randomUUID(), label: "", value: "" },
    ]);
  };

  const removeField = (id: string) => {
    setCustomFields((current) => current.filter((field) => field.id !== id));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const fields = customFields
      .map((field) => ({
        label: field.label.trim(),
        value: field.value.trim(),
      }))
      .filter((field) => field.label.length > 0);

    const test = testName.trim()
      ? {
          name: testName.trim(),
          result: testResult.trim(),
          reportUrl: testReportUrl.trim(),
        }
      : null;

    if (!currentSituation.trim() && !test && fields.length === 0) {
      toast.error("Add at least one medical record before saving.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/bookings/${booking._id}/medical`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentSituation,
            test,
            customFields: fields,
            doctorId: doctor._id,
            doctorName: doctor.fullName,
            actorId: doctor.userId ?? null,
            actorName: doctor.fullName || "Doctor",
            actorRole: "doctor",
          }),
        },
      );

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data: BookingType;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save the medical records.");
      }

      onSaved(result.data);
      setTestName("");
      setTestResult("");
      setTestReportUrl("");
      setCustomFields([{ id: "initial", label: "", value: "" }]);
      toast.success("Medical records saved to this visit.");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Could not save the medical records.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="text-sm font-semibold text-zinc-900">
          Add to this visit
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          {formatVisitLabel(booking)}
        </p>
      </div>

      <div className="mt-4 space-y-4">
        <label className="block">
          <span className="text-xs font-medium text-zinc-600">
            Current situation
          </span>
          <textarea
            className="mt-1.5 min-h-24 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            onChange={(event) => setCurrentSituation(event.target.value)}
            placeholder="Symptoms, diagnosis, condition, or treatment plan…"
            value={currentSituation}
          />
        </label>

        <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
            Test
          </p>
          <div className="mt-2 space-y-2">
            <input
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              onChange={(event) => setTestName(event.target.value)}
              placeholder="Test name (e.g. CBC)"
              type="text"
              value={testName}
            />
            <input
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              onChange={(event) => setTestResult(event.target.value)}
              placeholder="Result / findings"
              type="text"
              value={testResult}
            />
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-3 py-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-zinc-700">
                  PDF test report (optional)
                </span>
                <input
                  accept="application/pdf"
                  className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-[#e8f5f1] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-teal-800 hover:file:bg-[#dff1eb]"
                  disabled={uploadingReport}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleReportUpload(file);
                    event.target.value = "";
                  }}
                  type="file"
                />
                <span className="text-[11px] text-zinc-400">
                  PDF only, up to 10 MB. The file is hosted externally and only
                  its URL is saved.
                </span>
              </label>

              {uploadingReport ? (
                <p className="mt-2 flex items-center gap-2 text-xs text-teal-700">
                  <span className="loading loading-spinner loading-xs" />
                  Uploading report…
                </p>
              ) : testReportUrl ? (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <ReportLink
                    className="font-medium text-teal-700 underline underline-offset-2"
                    url={testReportUrl}
                  >
                    View uploaded report
                  </ReportLink>
                  <button
                    className="text-zinc-500 underline underline-offset-2 hover:text-red-600"
                    onClick={() => setTestReportUrl("")}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Additional fields
            </p>
            <button
              className="text-xs font-medium text-teal-700 transition-colors hover:text-teal-800"
              onClick={addField}
              type="button"
            >
              + Add field
            </button>
          </div>

          <div className="mt-2 space-y-2">
            {customFields.map((field) => (
              <div className="flex items-start gap-2" key={field.id}>
                <input
                  className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                  onChange={(event) =>
                    updateField(field.id, "label", event.target.value)
                  }
                  placeholder="Field name"
                  type="text"
                  value={field.label}
                />
                <input
                  className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                  onChange={(event) =>
                    updateField(field.id, "value", event.target.value)
                  }
                  placeholder="Value"
                  type="text"
                  value={field.value}
                />
                <button
                  aria-label="Remove field"
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  onClick={() => removeField(field.id)}
                  type="button"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#0d8a76] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={saving || uploadingReport}
        type="submit"
      >
        {uploadingReport
          ? "Uploading report…"
          : saving
            ? "Saving…"
            : "Save medical records"}
      </button>
    </form>
  );
};

const MedicalRecordsContent = () => {
  const { data: session, isPending } = useSession();
  const searchParams = useSearchParams();
  const queryPatient = searchParams.get("patient");

  const [doctor, setDoctor] = useState<DoctorType | null>(null);
  const [doctorLoading, setDoctorLoading] = useState(true);
  const [doctorError, setDoctorError] = useState("");
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [patientUsers, setPatientUsers] = useState<Record<string, PatientUser>>(
    {},
  );
  const [doctorsById, setDoctorsById] = useState<Record<string, DoctorSummary>>(
    {},
  );
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    queryPatient,
  );
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState<BookingType[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [patientCode, setPatientCode] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  const userId = session?.user?.id;
  const doctorId = doctor?._id;

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const loadDoctor = async () => {
      setDoctorLoading(true);
      setDoctorError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/doctors/user/${encodeURIComponent(userId)}`,
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("Failed to load doctor profile");

        const result = (await response.json()) as {
          success: boolean;
          data: DoctorType | null;
        };

        if (!result.data) {
          setDoctor(null);
          setDoctorError("No doctor profile is linked to this account.");
          return;
        }

        setDoctor(result.data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setDoctorError("Could not load your doctor profile.");
      } finally {
        if (!controller.signal.aborted) setDoctorLoading(false);
      }
    };

    void loadDoctor();

    return () => controller.abort();
  }, [userId]);

  useEffect(() => {
    if (!doctorId) return;

    const controller = new AbortController();

    const loadPatients = async () => {
      setBookingsLoading(true);
      setBookingsError("");

      try {
        const [bookingsResponse, patientsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/my-patients/${doctorId}`, {
            signal: controller.signal,
          }),
          fetch(`${API_BASE_URL}/patients`, { signal: controller.signal }),
        ]);

        if (!bookingsResponse.ok) {
          throw new Error("Failed to load patients");
        }

        const bookingsResult = (await bookingsResponse.json()) as {
          success: boolean;
          data?: BookingType[];
        };

        setBookings(Array.isArray(bookingsResult.data) ? bookingsResult.data : []);

        if (patientsResponse.ok) {
          const patientsResult = (await patientsResponse.json()) as {
            success: boolean;
            data?: PatientUser[];
          };

          if (Array.isArray(patientsResult.data)) {
            setPatientUsers(
              Object.fromEntries(
                patientsResult.data.map((patient) => [patient._id, patient]),
              ),
            );
          }
        }
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setBookingsError("Could not load your patients. Please try again.");
      } finally {
        if (!controller.signal.aborted) setBookingsLoading(false);
      }
    };

    void loadPatients();

    return () => controller.abort();
  }, [doctorId]);

  useEffect(() => {
    const controller = new AbortController();

    const loadDoctors = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/doctors?limit=50`, {
          signal: controller.signal,
        });

        if (!response.ok) return;

        const result = (await response.json()) as {
          success: boolean;
          data?: DoctorSummary[];
        };

        if (Array.isArray(result.data)) {
          setDoctorsById(
            Object.fromEntries(result.data.map((item) => [item._id, item])),
          );
        }
      } catch {
        return;
      }
    };

    void loadDoctors();

    return () => controller.abort();
  }, []);

  const patientSummaries = (() => {
    const map = new Map<string, PatientSummary>();

    bookings.forEach((booking) => {
      if (!booking.patient) return;

      const user = patientUsers[booking.patient];
      const bookingDate = booking.bookingDate ?? booking.date ?? "";
      const existing = map.get(booking.patient);

      if (!existing) {
        map.set(booking.patient, {
          patientId: booking.patient,
          name: user?.name || booking.patientPhone || "Patient",
          email: user?.email,
          image: user?.image,
          phone: booking.patientPhone,
          visits: 1,
          latestDate: bookingDate,
        });
        return;
      }

      existing.visits += 1;
      if (bookingDate > existing.latestDate) {
        existing.latestDate = bookingDate;
        existing.phone = booking.patientPhone ?? existing.phone;
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      b.latestDate.localeCompare(a.latestDate),
    );
  })();

  const filteredPatients = patientSummaries.filter((patient) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;

    return `${patient.name} ${patient.email ?? ""} ${patient.phone ?? ""}`
      .toLowerCase()
      .includes(term);
  });

  const effectivePatientId =
    selectedPatientId ?? patientSummaries[0]?.patientId ?? null;

  const selectedPatient =
    patientSummaries.find(
      (patient) => patient.patientId === effectivePatientId,
    ) ??
    (effectivePatientId && patientUsers[effectivePatientId]
      ? {
          patientId: effectivePatientId,
          name: patientUsers[effectivePatientId].name || "Patient",
          email: patientUsers[effectivePatientId].email,
          image: patientUsers[effectivePatientId].image,
          phone: undefined,
          visits: 0,
          latestDate: "",
        }
      : null);

  useEffect(() => {
    if (!effectivePatientId) return;

    const controller = new AbortController();

    const loadHistory = async () => {
      setHistoryLoading(true);
      setHistoryError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/patient-history/${encodeURIComponent(
            effectivePatientId,
          )}`,
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("Failed to load history");

        const result = (await response.json()) as {
          success: boolean;
          data?: BookingType[];
        };

        setHistory(Array.isArray(result.data) ? result.data : []);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setHistoryError("Could not load this patient's medical history.");
      } finally {
        if (!controller.signal.aborted) setHistoryLoading(false);
      }
    };

    void loadHistory();

    return () => controller.abort();
  }, [effectivePatientId]);

  const ownBookings = history.filter(
    (booking) => booking.doctorId === doctor?._id,
  );

  const editingBooking =
    history.find((booking) => booking._id === editingBookingId) ??
    ownBookings[0] ??
    null;

  const handleSaved = (updated: BookingType) => {
    setHistory((current) =>
      current.map((booking) =>
        booking._id === updated._id ? updated : booking,
      ),
    );
  };

  const handlePatientCodeSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const code = patientCode.trim();

    if (!code) return;

    setCodeLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/patient-history-by-id/${encodeURIComponent(code)}`,
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: {
          patient: {
            _id: string;
            patientId?: string;
            name?: string;
            email?: string;
            image?: string;
          };
        };
      } | null;

      if (!response.ok || !result?.success || !result.data?.patient) {
        throw new Error(result?.message || "No patient found with that id.");
      }

      const patient = result.data.patient;

      setPatientUsers((current) => ({
        ...current,
        [patient._id]: {
          _id: patient._id,
          name: patient.name,
          email: patient.email,
          image: patient.image,
        },
      }));
      setSelectedPatientId(patient._id);
      setEditingBookingId(null);
      setSearch("");
      toast.success(
        `Loaded history for ${patient.name || patient.patientId || "patient"}.`,
      );
    } catch (lookupError) {
      toast.error(
        lookupError instanceof Error
          ? lookupError.message
          : "Could not find that patient.",
      );
    } finally {
      setCodeLoading(false);
    }
  };

  if (isPending) return <PageSkeleton />;

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-zinc-700">
          You need to sign in to view medical records.
        </p>
      </div>
    );
  }

  if (doctorLoading) return <PageSkeleton />;

  if (doctorError || !doctor) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        {doctorError || "No doctor profile is linked to this account."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Doctor workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Medical Records
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Review a patient&apos;s previous visits and add tests, current
          situation, reports, or any custom field to the booking.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <form
            className="mb-3 rounded-xl border border-teal-100 bg-[#f5fbf9] p-3"
            onSubmit={handlePatientCodeSearch}
          >
            <label
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-800"
              htmlFor="patient-code-search"
            >
              Search by patient ID
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                autoComplete="off"
                className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                id="patient-code-search"
                onChange={(event) => setPatientCode(event.target.value)}
                placeholder="NHIMSPAT…"
                type="search"
                value={patientCode}
              />
              <button
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#0d8a76] px-3 text-xs font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={codeLoading}
                type="submit"
              >
                {codeLoading ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Find"
                )}
              </button>
            </div>
          </form>

          <label className="block">
            <span className="sr-only">Search patients</span>
            <input
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search patients…"
              type="search"
              value={search}
            />
          </label>

          {bookingsLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <span className="loading loading-spinner loading-md text-teal-700" />
            </div>
          ) : bookingsError ? (
            <p className="mt-4 text-xs text-amber-700">{bookingsError}</p>
          ) : filteredPatients.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-500">
              No patients found. Patients appear here after they book with you.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {filteredPatients.map((patient) => {
                const active = patient.patientId === effectivePatientId;

                return (
                  <li key={patient.patientId}>
                    <button
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                        active
                          ? "bg-teal-50 ring-1 ring-inset ring-teal-600/20"
                          : "hover:bg-zinc-50"
                      }`}
                      onClick={() => {
                        setSelectedPatientId(patient.patientId);
                        setEditingBookingId(null);
                      }}
                      type="button"
                    >
                      {patient.image ? (
                        <Image
                          alt={patient.name}
                          className="size-9 shrink-0 rounded-full object-cover ring-1 ring-teal-100"
                          height={36}
                          src={patient.image}
                          unoptimized
                          width={36}
                        />
                      ) : (
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700 ring-1 ring-teal-100">
                          {getInitials(patient.name)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-zinc-900">
                          {patient.name}
                        </span>
                        <span className="block truncate text-[11px] text-zinc-500">
                          {patient.phone || patient.email || "No contact"}
                        </span>
                      </span>
                      <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                        {patient.visits}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <main className="min-w-0 space-y-5">
          {!effectivePatientId ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
              <p className="text-sm font-medium text-zinc-700">
                Select a patient to view their medical history.
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Only patients who have booked with you are listed.
              </p>
            </div>
          ) : (
            <>
              <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    {selectedPatient?.image ? (
                      <Image
                        alt={selectedPatient.name}
                        className="size-12 shrink-0 rounded-full object-cover ring-1 ring-teal-100"
                        height={48}
                        src={selectedPatient.image}
                        unoptimized
                        width={48}
                      />
                    ) : (
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-100">
                        {getInitials(selectedPatient?.name ?? "Patient")}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-zinc-900">
                        {selectedPatient?.name ?? "Patient"}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {selectedPatient?.email ||
                          selectedPatient?.phone ||
                          "No contact details"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-zinc-500">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1">
                      {history.length} visit{history.length === 1 ? "" : "s"}
                    </span>
                    {selectedPatient?.phone ? (
                      <span className="rounded-full bg-zinc-100 px-2.5 py-1">
                        {selectedPatient.phone}
                      </span>
                    ) : null}
                  </div>
                </div>
              </section>

              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
                <section className="min-w-0">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    Previous medical history
                  </h2>

                  {historyLoading ? (
                    <div className="mt-3 flex min-h-40 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white">
                      <span className="loading loading-spinner loading-md text-teal-700" />
                    </div>
                  ) : historyError ? (
                    <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      {historyError}
                    </div>
                  ) : history.length === 0 ? (
                    <div className="mt-3 rounded-2xl border border-dashed border-zinc-200 bg-white px-5 py-10 text-center text-sm text-zinc-500">
                      No previous visits found for this patient.
                    </div>
                  ) : (
                    <div className="mt-3 space-y-4">
                      {history.map((booking) => {
                        const status = booking.status ?? "pending";
                        const doctorInfo = doctorsById[booking.doctorId];
                        const medical = booking.medical;
                        const isOwn = booking.doctorId === doctor._id;

                        return (
                          <article
                            className={`rounded-2xl border bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${
                              isOwn
                                ? "border-teal-200"
                                : "border-zinc-200/80"
                            }`}
                            key={booking._id}
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <p className="text-sm font-semibold text-zinc-900">
                                  {formatVisitLabel(booking)}
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-500">
                                  {doctorInfo?.fullName || "Doctor"}
                                  {doctorInfo?.specialization
                                    ? ` · ${doctorInfo.specialization}`
                                    : ""}
                                  {isOwn ? " · Your visit" : ""}
                                </p>
                              </div>
                              <span
                                className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
                              >
                                {statusLabels[status]}
                              </span>
                            </div>

                            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                              <div>
                                <dt className="text-xs text-zinc-500">Phone</dt>
                                <dd className="mt-0.5 font-medium text-zinc-800">
                                  {booking.patientPhone || "—"}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-xs text-zinc-500">Age</dt>
                                <dd className="mt-0.5 font-medium text-zinc-800">
                                  {booking.patientAge || "—"}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-xs text-zinc-500">Gender</dt>
                                <dd className="mt-0.5 font-medium text-zinc-800">
                                  {capitalize(booking.gender)}
                                </dd>
                              </div>
                              <div className="sm:col-span-3">
                                <dt className="text-xs text-zinc-500">
                                  Symptoms / reason for visit
                                </dt>
                                <dd className="mt-0.5 text-zinc-700">
                                  {booking.notes || "—"}
                                </dd>
                              </div>
                            </dl>

                            {medical?.currentSituation ? (
                              <div className="mt-4 rounded-xl bg-teal-50/60 px-3.5 py-3 ring-1 ring-inset ring-teal-600/10">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                                  Current situation
                                </p>
                                <p className="mt-1 whitespace-pre-line text-sm text-zinc-700">
                                  {medical.currentSituation}
                                </p>
                              </div>
                            ) : null}

                            {medical?.tests && medical.tests.length > 0 ? (
                              <div className="mt-4">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                                  Tests
                                </p>
                                <ul className="mt-2 space-y-2">
                                  {medical.tests.map((test, index) => (
                                    <li
                                      className="rounded-lg border border-zinc-200 bg-zinc-50/60 px-3 py-2.5"
                                      key={test._id ?? `${test.name}-${index}`}
                                    >
                                      <div className="flex flex-wrap items-start justify-between gap-2">
                                        <p className="text-sm font-medium text-zinc-900">
                                          {test.name}
                                        </p>
                                        <span className="text-[10px] text-zinc-400">
                                          {formatDateTime(test.createdAt)}
                                        </span>
                                      </div>
                                      {test.result ? (
                                        <p className="mt-1 text-xs text-zinc-600">
                                          {test.result}
                                        </p>
                                      ) : null}
                                      <div className="mt-1 flex flex-wrap items-center gap-2">
                                        {test.reportUrl ? (
                                          <ReportLink url={test.reportUrl} />
                                        ) : null}
                                        {test.addedBy?.doctorName ? (
                                          <span className="text-[11px] text-zinc-400">
                                            Added by {test.addedBy.doctorName}
                                          </span>
                                        ) : null}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}

                            {medical?.customFields &&
                            medical.customFields.length > 0 ? (
                              <div className="mt-4">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                                  Additional information
                                </p>
                                <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                                  {medical.customFields.map((field, index) => (
                                    <div
                                      className="rounded-lg border border-zinc-200 bg-white px-3 py-2"
                                      key={
                                        field._id ??
                                        `${field.label}-${index}`
                                      }
                                    >
                                      <dt className="text-[11px] font-medium text-zinc-500">
                                        {field.label}
                                      </dt>
                                      <dd className="mt-0.5 whitespace-pre-line text-sm text-zinc-700">
                                        {field.value || "—"}
                                      </dd>
                                    </div>
                                  ))}
                                </dl>
                              </div>
                            ) : null}

                            {!medical?.currentSituation &&
                            (!medical?.tests || medical.tests.length === 0) &&
                            (!medical?.customFields ||
                              medical.customFields.length === 0) ? (
                              <p className="mt-4 text-xs text-zinc-500">
                                No medical records have been added to this
                                visit yet.
                              </p>
                            ) : null}

                            {isOwn ? (
                              <button
                                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 px-3.5 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-100"
                                onClick={() =>
                                  setEditingBookingId(booking._id)
                                }
                                type="button"
                              >
                                Add / update records for this visit
                              </button>
                            ) : null}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                <aside className="min-w-0">
                  {ownBookings.length > 1 ? (
                    <label className="mb-3 block">
                      <span className="text-xs font-medium text-zinc-600">
                        Visit to update
                      </span>
                      <select
                        className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                        onChange={(event) =>
                          setEditingBookingId(event.target.value)
                        }
                        value={editingBooking?._id ?? ""}
                      >
                        {ownBookings.map((booking) => (
                          <option key={booking._id} value={booking._id}>
                            {formatVisitLabel(booking)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}

                  {editingBooking ? (
                    <MedicalRecordForm
                      booking={editingBooking}
                      doctor={doctor}
                      key={editingBooking._id}
                      onSaved={handleSaved}
                    />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-5 py-8 text-center text-sm text-zinc-500">
                      You have no visit with this patient to update.
                    </div>
                  )}
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

const MedicalRecordsPage = () => (
  <Suspense fallback={<PageSkeleton />}>
    <MedicalRecordsContent />
  </Suspense>
);

export default MedicalRecordsPage;
