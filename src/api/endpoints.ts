import { apiRequest } from "./client";
import type {
  AdminCreate,
  AdminResponse,
  AdminSpecialistsListResponse,
  AdminUpdate,
  AppointmentCreate,
  AppointmentListResponse,
  AppointmentResponse,
  AppointmentStatus,
  AppointmentUpdate,
  ApprovalStatus,
  AvailabilityStatus,
  ConsentRecord,
  ConsentRequest,
  ForgotPasswordRequest,
  ForumAnswerCreate,
  ForumAnswerResponse,
  ForumCategory,
  ForumQuestionCreate,
  ForumQuestionListResponse,
  ForumQuestionResponse,
  HelplinesConfigResponse,
  LoginRequest,
  PatientCreate,
  PatientResponse,
  PatientSafeSummary,
  PatientSpecialistView,
  PatientUpdate,
  PhiAuditLogResponse,
  ResendOtpRequest,
  ResetPasswordRequest,
  SessionMessagesResponse,
  SpecialistApprovalResponse,
  SpecialistCreate,
  SpecialistDetailResponse,
  SpecialistListResponse,
  SpecialistOverrideRequest,
  SpecialistReviewQueueResponse,
  SpecialistReviewResponse,
  SpecialistType,
  SpecialistUpdate,
  TokenResponse,
  UserType,
  VerifyOtpRequest,
} from "./types";

function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      sp.set(k, String(v));
    }
  }
  const str = sp.toString();
  return str ? `?${str}` : "";
}

export const authApi = {
  login: (data: LoginRequest) =>
    apiRequest<TokenResponse>("/api/v1/auth/login", { method: "POST", body: data, skipAuth: true }),
  verifyOtp: (data: VerifyOtpRequest) =>
    apiRequest<{ message: string; is_verified: boolean }>("/api/v1/auth/verify-otp", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),
  resendOtp: (data: ResendOtpRequest) =>
    apiRequest<{ message: string }>("/api/v1/auth/resend-otp", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),
  forgotPassword: (data: ForgotPasswordRequest) =>
    apiRequest<{ message: string }>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),
  resetPassword: (data: ResetPasswordRequest) =>
    apiRequest<{ message: string }>("/api/v1/auth/reset-password", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),
  helplines: () =>
    apiRequest<HelplinesConfigResponse>("/api/v1/auth/helplines", { skipAuth: true }),
};

export const agentApi = {
  getSessionMessages: (sessionId: string) =>
    apiRequest<SessionMessagesResponse>(
      `/api/v1/agent/sessions/${encodeURIComponent(sessionId)}/messages`,
    ),
};

export const patientsApi = {
  register: (data: PatientCreate) =>
    apiRequest<PatientResponse>("/api/v1/patients/", { method: "POST", body: data, skipAuth: true }),
  me: () => apiRequest<PatientResponse>("/api/v1/patients/me"),
  update: (id: string, data: PatientUpdate) =>
    apiRequest<PatientResponse>(`/api/v1/patients/${id}`, { method: "PATCH", body: data }),
  listConsents: () => apiRequest<ConsentRecord[]>("/api/v1/patients/me/consent"),
  recordConsent: (data: ConsentRequest) =>
    apiRequest<ConsentRecord>("/api/v1/patients/me/consent", { method: "POST", body: data }),
  listAssessments: (params?: { page?: number; page_size?: number; is_completed?: boolean }) =>
    apiRequest<PatientSafeSummary[]>(`/api/v1/patients/me/assessments${qs(params ?? {})}`),
  myPatients: () => apiRequest<PatientSpecialistView[]>("/api/v1/patients/my-patients"),
  getByIdAsSpecialist: (id: string) =>
    apiRequest<PatientSpecialistView>(`/api/v1/patients/${id}`),
  listAllAsSuperAdmin: (params?: { skip?: number; limit?: number }) =>
    apiRequest<PatientResponse[]>(`/api/v1/patients/${qs(params ?? {})}`),
};

export const specialistsApi = {
  register: (data: SpecialistCreate) =>
    apiRequest<SpecialistDetailResponse>("/api/v1/specialists/", {
      method: "POST",
      body: data,
      skipAuth: true,
    }),
  listPublic: (params?: {
    skip?: number;
    limit?: number;
    city?: string;
    specialist_type?: SpecialistType;
    availability_status?: AvailabilityStatus;
    max_fee?: number;
    q?: string;
  }) =>
    apiRequest<SpecialistListResponse[]>(`/api/v1/specialists/${qs(params ?? {})}`, {
      skipAuth: true,
    }),
  getPublicCard: (id: string) =>
    apiRequest<SpecialistListResponse>(`/api/v1/specialists/${id}/public`, { skipAuth: true }),
  me: () => apiRequest<SpecialistDetailResponse>("/api/v1/specialists/me"),
  getById: (id: string) => apiRequest<SpecialistDetailResponse>(`/api/v1/specialists/${id}`),
  update: (id: string, data: SpecialistUpdate) =>
    apiRequest<SpecialistDetailResponse>(`/api/v1/specialists/${id}`, {
      method: "PATCH",
      body: data,
    }),
  remove: (id: string) =>
    apiRequest<SpecialistDetailResponse>(`/api/v1/specialists/${id}`, { method: "DELETE" }),
  listReviews: () => apiRequest<SpecialistReviewQueueResponse>("/api/v1/specialists/me/reviews"),
  getReview: (sessionId: string) =>
    apiRequest<SpecialistReviewResponse>(`/api/v1/specialists/me/reviews/${encodeURIComponent(sessionId)}`),
  overrideReview: (sessionId: string, data: SpecialistOverrideRequest) =>
    apiRequest<{ session_id: string; review_status: string; evidence_ledger: Record<string, unknown> }>(
      `/api/v1/specialists/me/reviews/${encodeURIComponent(sessionId)}/override`,
      { method: "POST", body: data },
    ),
};

export const appointmentsApi = {
  create: (data: AppointmentCreate) =>
    apiRequest<AppointmentResponse>("/api/v1/appointments/", { method: "POST", body: data }),
  listMine: (params?: { status?: AppointmentStatus; page?: number; page_size?: number }) =>
    apiRequest<AppointmentListResponse>(`/api/v1/appointments/me${qs(params ?? {})}`),
  getById: (id: string) => apiRequest<AppointmentResponse>(`/api/v1/appointments/${id}`),
  update: (id: string, data: AppointmentUpdate) =>
    apiRequest<AppointmentResponse>(`/api/v1/appointments/${id}`, { method: "PATCH", body: data }),
  remove: (id: string) =>
    apiRequest<void>(`/api/v1/appointments/${id}`, { method: "DELETE" }),
};

export const forumApi = {
  listQuestions: (params?: { category?: ForumCategory; page?: number; page_size?: number }) =>
    apiRequest<ForumQuestionListResponse>(`/api/v1/forum/questions${qs(params ?? {})}`),
  getQuestion: (id: string) =>
    apiRequest<ForumQuestionResponse>(`/api/v1/forum/questions/${id}`),
  createQuestion: (data: ForumQuestionCreate) =>
    apiRequest<ForumQuestionResponse>("/api/v1/forum/questions", { method: "POST", body: data }),
  deleteQuestion: (id: string) =>
    apiRequest<void>(`/api/v1/forum/questions/${id}`, { method: "DELETE" }),
  createAnswer: (questionId: string, data: ForumAnswerCreate) =>
    apiRequest<ForumAnswerResponse>(`/api/v1/forum/questions/${questionId}/answers`, {
      method: "POST",
      body: data,
    }),
  deleteAnswer: (answerId: string) =>
    apiRequest<void>(`/api/v1/forum/answers/${answerId}`, { method: "DELETE" }),
};

export const adminsApi = {
  me: () => apiRequest<AdminResponse>("/api/v1/admins/me"),
  list: (params?: { skip?: number; limit?: number }) =>
    apiRequest<AdminResponse[]>(`/api/v1/admins/${qs(params ?? {})}`),
  getById: (id: string) => apiRequest<AdminResponse>(`/api/v1/admins/${id}`),
  create: (data: AdminCreate) =>
    apiRequest<AdminResponse>("/api/v1/admins/", { method: "POST", body: data }),
  update: (id: string, data: AdminUpdate) =>
    apiRequest<AdminResponse>(`/api/v1/admins/${id}`, { method: "PATCH", body: data }),
  listSpecialists: (params?: {
    approval_status?: ApprovalStatus;
    q?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiRequest<AdminSpecialistsListResponse>(`/api/v1/admins/specialists${qs(params ?? {})}`),
  setSpecialistApproval: (id: string, approval_status: ApprovalStatus) =>
    apiRequest<SpecialistApprovalResponse>(`/api/v1/admins/specialists/${id}/approval`, {
      method: "PATCH",
      body: { approval_status },
    }),
  listAuditLogs: (params?: {
    page?: number;
    page_size?: number;
    actor_role?: UserType;
    action?: string;
    resource_type?: string;
  }) => apiRequest<PhiAuditLogResponse>(`/api/v1/admins/audit-logs${qs(params ?? {})}`),
  setupSuperAdmin: (registrationKey: string) =>
    apiRequest<AdminResponse>("/api/v1/admins/setup-superadmin", {
      method: "POST",
      skipAuth: true,
      extraHeaders: { "X-Admin-Registration-Key": registrationKey },
    }),
};

