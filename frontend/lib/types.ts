export type Role = 'patient' | 'medecin' | 'admin';
export type UserStatus = 'active' | 'pending' | 'rejected' | 'suspended';
export type DoctorValidationStatus = 'pending' | 'validated' | 'rejected';
export type LabStatus = 'on' | 'slow' | 'off';
export type AppointmentStatus = 'pending' | 'confirmed' | 'refused' | 'postponed' | 'cancelled';
export type ResultStatus = 'draft' | 'published';
export type ResultInterpretation = 'in_range' | 'above_range' | 'below_range';
export type ComplaintPriority = 'hi' | 'mid' | 'lo';
export type ComplaintStatus = 'open' | 'prog' | 'done';
export type NoteSubject = 'glycemie' | 'hba1c' | 'alimentation' | 'rappel';
export type ProductStatus = 'draft' | 'published';

export interface Lab {
  _id: string;
  name: string;
  city: string;
  address: string;
  openingHours: string;
  analyzerModel: string;
  status: LabStatus;
  tags: string[];
  homeSampling?: boolean;
  patientsCount?: number;
}

export interface AnalysisType {
  _id: string;
  code: string;
  name: string;
  unit: string;
  referenceMin: number;
  referenceMax: number;
  decimals: number;
  fastingHours: number;
  durationMinutes: number;
  description: string;
}

export interface PatientProfile {
  _id: string;
  userId: string;
  patientCode: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  sex?: 'F' | 'M';
  phone?: string;
  height?: string;
  weight?: string;
  bloodGroup?: string;
  diabetesType?: 'type1' | 'type2' | null;
  followUpType?: string;
  medicalHistory?: string;
  currentTreatments?: string;
  labId?: Lab | string;
  referringDoctorId?: DoctorProfile | string;
  createdAt: string;
}

export interface DoctorProfile {
  _id: string;
  userId: string | { _id: string; email: string };
  firstName: string;
  lastName: string;
  labId: Lab | string;
  licenceNumber: string;
  justificationFileUrl?: string;
  validationStatus: DoctorValidationStatus;
  validatedAt?: string;
}

export interface Appointment {
  _id: string;
  patientId: PatientProfile | string;
  labId: Lab | string;
  doctorId?: DoctorProfile | string;
  analysisTypeId: AnalysisType | string;
  requestedDate: string;
  requestedTime?: string;
  confirmedDate?: string;
  confirmedTime?: string;
  status: AppointmentStatus;
  prescriberName?: string;
  prescriptionFileUrl?: string;
  preparationInstructions?: string;
  messageToPatient?: string;
  createdAt: string;
}

export interface Result {
  _id: string;
  patientId: PatientProfile | string;
  doctorId: DoctorProfile | string;
  labId: string;
  analysisTypeId: AnalysisType | string;
  appointmentId?: string;
  value: number;
  unit: string;
  referenceMin: number;
  referenceMax: number;
  interpretation: ResultInterpretation;
  status: ResultStatus;
  labComment?: string;
  attachmentUrl?: string;
  sampledAt: string;
  publishedAt?: string;
}

export interface Note {
  _id: string;
  patientId: PatientProfile | string;
  doctorId: DoctorProfile | string;
  subject: NoteSubject;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface MessageItem {
  _id: string;
  patientId: string;
  doctorId: string;
  senderRole: Role;
  body: string;
  createdAt: string;
}

export interface Complaint {
  _id: string;
  number: string;
  patientId: PatientProfile | string;
  motif: string;
  relatedAnalysis?: string;
  message: string;
  attachmentUrl?: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  adminResponse?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface Product {
  _id: string;
  name: string;
  sku: string;
  category: string;
  brand?: string;
  price: number;
  stock: number;
  stockAlertThreshold: number;
  description?: string;
  labIds: (Lab | string)[];
  images: string[];
  status: ProductStatus;
  createdAt: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  role: Role;
  locale: string;
  status: UserStatus;
  profile?: PatientProfile | DoctorProfile | null;
}
