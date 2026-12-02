export interface DoctorType {
  _id: string;
  doctorId?: string;
  hospitalId?: string;
  fullName: string;
  bmdcRegistrationNumber: string;
  medicalQualification: string;
  specialization: string;
  yearsOfExperience: string;
  professionalPhoneNumber: string;
  currentHospitalAffiliation: string;
  userId: string;
  credentialDocuments: string[];
  createAt: string;
  status: "pending" | "approved" | "rejected";
}

export type UserRole = "patient" | "doctor" | "admin" | "hospital";

export interface PatientType {
  _id: string;
  patientId?: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string;
  createdAt: string;
  updatedAt: string;
  role: UserRole;
}

export interface PrescriptionMedicine {
  _id?: string;
  name: string;
  dosage?: string;
  eatRule?: string;
  duration?: string;
  notes?: string;
}

export interface PrescriptionType {
  _id: string;
  bookingId?: string | null;
  patientId: string;
  patientName?: string;
  doctorId: string;
  doctorName?: string;
  diagnosis?: string;
  advice?: string;
  medicines: PrescriptionMedicine[];
  createdAt?: string;
  updatedAt?: string;
}

export interface HospitalType {
  _id: string;
  hospitalId?: string;
  hospitalName?: string;
  hospitalType?: string;
  hospitalRegistrationNumber?: string;
  establishedYear?: number | string | null;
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
  status?: string;
  createdAt?: string;
}
