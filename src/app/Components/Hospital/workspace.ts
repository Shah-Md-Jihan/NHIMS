import type { DoctorType, HospitalType } from "../Type/type";

export const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export interface HospitalBooking {
  _id: string;
  bookingId?: string;
  doctorId: string;
  patient?: string;
  patientName?: string;
  patientPhone?: string;
  patientAge?: string;
  gender?: string;
  notes?: string;
  bookingDate?: string;
  date?: string;
  time?: string;
  status?: "pending" | "approved" | "rejected";
  createdAt?: string;
  updatedAt?: string;
}

export interface HospitalPatientSummary {
  _id: string;
  patientId?: string | null;
  name?: string;
  email?: string;
  image?: string;
  phone?: string | null;
  visits: number;
  latestDate?: string;
}

export interface HospitalProfile extends HospitalType {
  userId?: string;
  representativeFullName?: string;
  representativeDesignation?: string;
  representativeEmail?: string;
  representativeContactNumber?: string;
  representativeNid?: string;
  reviewedAt?: string;
  documents?: {
    hospitalLicenseUrl?: string;
    registrationCertificateUrl?: string;
    tradeLicenseUrl?: string;
    supportingDocumentUrls?: string[];
  };
}

export interface HospitalWorkspaceData {
  hospital: HospitalProfile;
  doctors: DoctorType[];
  bookings: HospitalBooking[];
  patients: HospitalPatientSummary[];
}

export interface PatientHistoryResult {
  patient: {
    _id: string;
    patientId?: string | null;
    name?: string;
    email?: string;
    image?: string;
    phone?: string | null;
  };
  bookings: HospitalBooking[];
  records: {
    tests?: Array<{
      _id?: string;
      name: string;
      result?: string;
      reportUrl?: string;
      doctorName?: string;
      createdAt?: string;
    }>;
    notes?: Array<{
      _id?: string;
      text: string;
      doctorName?: string;
      createdAt?: string;
    }>;
  };
  prescriptions: Array<{
    _id: string;
    diagnosis?: string;
    advice?: string;
    doctorName?: string;
    createdAt?: string;
    medicines?: Array<{
      name: string;
      dosage?: string;
      eatRule?: string;
      duration?: string;
    }>;
  }>;
}

export const loadHospitalWorkspace = async (
  userId: string,
  signal?: AbortSignal,
): Promise<HospitalWorkspaceData> => {
  const response = await fetch(
    `${API_BASE_URL}/hospital-admin/${encodeURIComponent(userId)}`,
    { signal },
  );

  const result = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: HospitalWorkspaceData;
  } | null;

  if (!response.ok || !result?.success || !result.data) {
    throw new Error(
      result?.message || "Could not load your hospital workspace.",
    );
  }

  return result.data;
};

export const loadPatientHistory = async (
  patientCode: string,
  signal?: AbortSignal,
): Promise<PatientHistoryResult> => {
  const response = await fetch(
    `${API_BASE_URL}/patient-history-by-id/${encodeURIComponent(patientCode)}`,
    { signal },
  );

  const result = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: PatientHistoryResult;
  } | null;

  if (!response.ok || !result?.success || !result.data) {
    throw new Error(result?.message || "No patient found with that id.");
  }

  return result.data;
};

export const formatDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatDateTime = (value?: string) => {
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

export const bookingDateLabel = (booking: HospitalBooking) => {
  if (booking.bookingDate) return formatDateTime(booking.bookingDate);
  if (booking.date) {
    return `${booking.date}${booking.time ? ` · ${booking.time}` : ""}`;
  }
  return formatDate(booking.createdAt);
};

export const getInitials = (name?: string) => {
  const initials = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "H";
};

export const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

export const statusLabels: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};
