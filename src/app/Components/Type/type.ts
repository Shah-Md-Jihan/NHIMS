export interface DoctorType {
  _id: string;
  doctorId?: string;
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

export interface PatientType {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string;
  createdAt: string;
  updatedAt: string;
  role: "patient" | "doctor" | "admin";
}
