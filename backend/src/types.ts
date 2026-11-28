export type Role = 'patient' | 'medecin' | 'admin';

export type UserStatus = 'active' | 'pending' | 'rejected' | 'suspended';

export type DoctorValidationStatus = 'pending' | 'validated' | 'rejected';

export type LabStatus = 'on' | 'slow' | 'off';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'refused'
  | 'postponed'
  | 'cancelled';

export type ResultStatus = 'draft' | 'published';

export type ResultInterpretation = 'in_range' | 'above_range' | 'below_range';

export type ComplaintPriority = 'hi' | 'mid' | 'lo';

export type ComplaintStatus = 'open' | 'prog' | 'done';

export type NoteSubject = 'glycemie' | 'hba1c' | 'alimentation' | 'rappel';

export type Locale = 'fr' | 'ar' | 'en' | 'de';

export interface AuthTokenPayload {
  sub: string;
  role: Role;
}
