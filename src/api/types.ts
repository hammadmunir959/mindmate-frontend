import type {
  ACCOUNT_STATUSES,
  ADMIN_ROLES,
  APPOINTMENT_STATUSES,
  APPROVAL_STATUSES,
  AVAILABILITY_STATUSES,
  CONSULTATION_MODES,
  FORUM_CATEGORIES,
  GENDERS,
  SPECIALIST_TYPES,
  USER_TYPES,
} from "../lib/enums";

export type UserType = (typeof USER_TYPES)[number];
export type Gender = (typeof GENDERS)[number];
export type AdminRole = (typeof ADMIN_ROLES)[number];
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];
export type ConsultationMode = (typeof CONSULTATION_MODES)[number];
export type SpecialistType = (typeof SPECIALIST_TYPES)[number];
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];
export type ForumCategory = (typeof FORUM_CATEGORIES)[number];
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/* Auth */
export interface LoginRequest {
  email: string;
  password: string;
  user_type: UserType;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user_type: UserType;
  user_id: string;
  admin_role?: AdminRole | null;
}

export interface HelplinesConfigResponse {
  emergency: string;
  umang: string;
  rozan: string;
  verified_on: string;
}

export interface SessionMessageItem {
  role: "user" | "assistant" | string;
  content: string;
}

export interface SessionMessagesResponse {
  session_id: string;
  is_completed: boolean;
  review_status: string;
  risk_hold: boolean;
  risk_tier: string;
  messages: SessionMessageItem[];
}

export interface SpecialistReviewQueueItem {
  id: string;
  session_id: string;
  patient_id: string;
  patient_name: string;
  is_completed: boolean;
  review_status: string;
  risk_tier: string;
  risk_hold: boolean;
  created_at: string;
}

export interface SpecialistReviewQueueResponse {
  reviews: SpecialistReviewQueueItem[];
  total: number;
}

export interface AdminSpecialistsListResponse {
  specialists: SpecialistDetailResponse[];
  total: number;
  page: number;
  page_size: number;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
  user_type: "patient" | "specialist";
}

export interface ResendOtpRequest {
  email: string;
  user_type: "patient" | "specialist";
}

export interface ForgotPasswordRequest {
  email: string;
  user_type: "patient" | "specialist";
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  new_password: string;
  user_type: "patient" | "specialist";
}

/* Patient */
export interface PatientCreate {
  first_name: string;
  last_name: string;
  email: string;
  date_of_birth: string;
  gender: Gender;
  phone?: string | null;
  city?: string | null;
  country?: string | null;
  password: string;
}

export interface PatientUpdate {
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  city?: string | null;
  country?: string | null;
}

export interface PatientResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  date_of_birth: string;
  gender: Gender;
  phone: string | null;
  city: string | null;
  country: string | null;
  account_status: AccountStatus;
  is_active: boolean;
  is_verified: boolean;
}

/** Limited view returned to appointment-linked specialists (NO email/phone/DOB). */
export interface PatientSpecialistView {
  id: string;
  first_name: string;
  last_name: string;
  gender: Gender;
  city: string | null;
  country: string | null;
  account_status: AccountStatus;
}

export interface ConsentRecord {
  id: string;
  consent_type: string;
  policy_version: string;
  granted: boolean;
  accepted_at: string;
}

export interface ConsentRequest {
  consent_type: string;
  policy_version: string;
  granted: boolean;
}

/** D22-07 patient-safe screening summary allow-list. */
export interface PatientSafeSummary {
  id: string;
  session_id: string;
  is_completed: boolean;
  review_status: string;
  risk_tier: string;
  risk_hold: boolean;
  interview_summary: string | null;
  recommended_specialists: unknown;
}

/* Specialist */
export interface SpecialistCreate {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  cnic_number?: string | null;
  gender?: Gender | null;
  specialist_type?: SpecialistType | null;
  years_experience?: number;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  clinic_name?: string | null;
  consultation_fee?: number | null;
  bio?: string | null;
  languages_spoken?: string[];
  password: string;
}

export interface SpecialistUpdate {
  phone?: string | null;
  city?: string | null;
  address?: string | null;
  clinic_name?: string | null;
  consultation_fee?: number | null;
  bio?: string | null;
  languages_spoken?: string[];
  availability_status?: AvailabilityStatus;
  education_records?: Array<Record<string, unknown>>;
  experience_records?: Array<Record<string, unknown>>;
  specialties_in_mental_health?: string[];
  therapy_methods?: string[];
  documents?: string[];
}

/** Minimal public directory card — strictly NO contact fields or CNIC. */
export interface SpecialistListResponse {
  id: string;
  first_name: string;
  last_name: string;
  specialist_type: SpecialistType | null;
  years_experience: number | null;
  city: string | null;
  country: string | null;
  clinic_name: string | null;
  consultation_fee: number | null;
  bio: string | null;
  availability_status: AvailabilityStatus;
  is_verified: boolean;
  specialties_in_mental_health: string[] | null;
  therapy_methods: string[] | null;
}

export interface SpecialistDetailResponse extends SpecialistListResponse {
  email: string;
  phone: string | null;
  cnic_number: string | null;
  gender: Gender | null;
  address: string | null;
  languages_spoken: string[] | null;
  approval_status: ApprovalStatus;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
  education_records: Array<Record<string, unknown>> | null;
  experience_records: Array<Record<string, unknown>> | null;
  documents: string[] | null;
}

/* Specialist clinical review */
export type CriterionStatus = "met" | "not_met" | "uncertain" | "not_assessed";

export interface LedgerQuote {
  turn: number;
  quote: string;
}

export interface LedgerEntry {
  criterion_id: string;
  status: CriterionStatus;
  strength?: string;
  evidence?: LedgerQuote[];
  asked_count?: number;
  updated_by?: string;
}

export interface DecisionTraceRecord {
  turn: number;
  decision: string;
  table: string;
  table_version: string;
  rule_id: string;
  inputs_digest: string;
  inputs?: Record<string, unknown>;
  output?: Record<string, unknown>;
  alternatives_blocked?: string[];
  llm_involved?: boolean;
}

export interface ScreenResultItem {
  status: string;
  rule_id: string;
  indicative_icd10cm: string | null;
}

export interface SpecialistReviewResponse {
  session_id: string;
  review_status: string;
  risk_hold: boolean;
  risk_tier: string;
  evidence_ledger: Record<string, LedgerEntry>;
  decision_trace: DecisionTraceRecord[];
  screening_summary: {
    disclaimer: string;
    risk_tier: string;
    modules_visited: string[];
    criteria_met: string[];
    screen_results: Record<string, ScreenResultItem>;
    trace_count: number;
  };
}

export interface SpecialistOverrideRequest {
  criterion_id?: string;
  status?: CriterionStatus;
  release_to_patient?: boolean;
}

/* Appointments */
export interface AppointmentCreate {
  specialist_id: string;
  assessment_session_id?: string | null;
  scheduled_at: string;
  duration_minutes: number;
  appointment_type: ConsultationMode;
  reason?: string | null;
}

export interface AppointmentUpdate {
  status?: AppointmentStatus;
  notes?: string | null;
  scheduled_at?: string;
  duration_minutes?: number;
  meeting_link?: string | null;
}

export interface AppointmentResponse {
  id: string;
  patient_id: string;
  specialist_id: string;
  assessment_session_id: string | null;
  scheduled_at: string;
  duration_minutes: number;
  appointment_type: ConsultationMode;
  reason: string | null;
  status: AppointmentStatus;
  meeting_link: string | null;
  specialist_name?: string | null;
  patient_name?: string | null;
  assessment_session_ref?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentListResponse {
  appointments: AppointmentResponse[];
  total: number;
}

/* Forum */
export interface ForumAnswerCreate {
  content: string;
}

export interface ForumAnswerResponse {
  id: string;
  question_id: string;
  specialist_id: string;
  content: string;
  created_at: string;
  specialist_name: string | null;
}

export interface ForumQuestionCreate {
  title: string;
  content: string;
  category: ForumCategory;
  is_anonymous: boolean;
}

export interface ForumQuestionResponse {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  is_anonymous: boolean;
  user_id: string | null;
  user_type: UserType | null;
  author_name: string | null;
  is_owner?: boolean;
  created_at: string;
  answers: ForumAnswerResponse[];
}

export interface ForumQuestionListResponse {
  questions: ForumQuestionResponse[];
  total: number;
  page: number;
  page_size: number;
}

/* Admin */
export interface AdminCreate {
  first_name: string;
  last_name: string;
  email: string;
  role: AdminRole;
  password: string;
}

export interface AdminUpdate {
  first_name?: string;
  last_name?: string;
  role?: AdminRole;
  status?: AccountStatus;
}

export interface AdminResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: AdminRole;
  status: AccountStatus;
  is_active: boolean;
}

export interface SpecialistApprovalResponse {
  id: string;
  approval_status: ApprovalStatus;
  is_publicly_available: boolean;
}

export interface PhiAuditLogItem {
  id: string;
  actor_id: string;
  actor_role: UserType;
  action: string;
  resource_type: string;
  resource_id: string;
  created_at: string;
}

export interface PhiAuditLogResponse {
  logs: PhiAuditLogItem[];
  total: number;
  page: number;
  page_size: number;
}

/* SSE Chat */
export interface EscalationFlag {
  level: "low" | "medium" | "high" | "critical";
  reason: string;
  detected_at_turn: number;
}

export interface SseEventPayload {
  content?: string;
  session_id?: string;
  escalation?: EscalationFlag;
  is_completed?: boolean;
  error?: string;
  status?: number;
}

