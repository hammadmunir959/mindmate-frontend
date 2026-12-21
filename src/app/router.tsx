import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RequireRole, RequireSuperAdmin } from "./guards";
import { AppErrorBoundary, ForbiddenPage, NotFoundPage } from "../features/system/SystemPages";
import { SkeletonList } from "../components/ui/States";

const LandingPage = lazy(() =>
  import("../features/public/LandingPage").then((m) => ({ default: m.LandingPage })),
);
const SpecialistsPage = lazy(() =>
  import("../features/public/SpecialistsPage").then((m) => ({ default: m.SpecialistsPage })),
);
const ForumListPage = lazy(() =>
  import("../features/public/ForumListPage").then((m) => ({ default: m.ForumListPage })),
);
const ForumDetailPage = lazy(() =>
  import("../features/public/ForumDetailPage").then((m) => ({ default: m.ForumDetailPage })),
);
const SupportPage = lazy(() =>
  import("../features/public/SupportPage").then((m) => ({ default: m.SupportPage })),
);

const LoginPage = lazy(() =>
  import("../features/auth/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("../features/auth/RegisterPage").then((m) => ({ default: m.RegisterPage })),
);
const VerifyOtpPage = lazy(() =>
  import("../features/auth/VerifyOtpPage").then((m) => ({ default: m.VerifyOtpPage })),
);
const ForgotResetPage = lazy(() =>
  import("../features/auth/ForgotResetPage").then((m) => ({ default: m.ForgotResetPage })),
);

const PatientDashboard = lazy(() =>
  import("../features/patient/PatientDashboard").then((m) => ({ default: m.PatientDashboard })),
);
const ConsentPage = lazy(() =>
  import("../features/patient/ConsentPage").then((m) => ({ default: m.ConsentPage })),
);
const ChatPage = lazy(() =>
  import("../features/patient/ChatPage").then((m) => ({ default: m.ChatPage })),
);
const AssessmentsPage = lazy(() =>
  import("../features/patient/AssessmentsPage").then((m) => ({ default: m.AssessmentsPage })),
);
const BookAppointmentPage = lazy(() =>
  import("../features/patient/BookAppointmentPage").then((m) => ({ default: m.BookAppointmentPage })),
);
const PatientAppointmentsPage = lazy(() =>
  import("../features/patient/PatientAppointmentsPage").then((m) => ({ default: m.PatientAppointmentsPage })),
);
const AskQuestionPage = lazy(() =>
  import("../features/patient/AskQuestionPage").then((m) => ({ default: m.AskQuestionPage })),
);
const PatientProfilePage = lazy(() =>
  import("../features/patient/PatientProfilePage").then((m) => ({ default: m.PatientProfilePage })),
);

const SpecialistDashboard = lazy(() =>
  import("../features/specialist/SpecialistDashboard").then((m) => ({ default: m.SpecialistDashboard })),
);
const SpecialistProfilePage = lazy(() =>
  import("../features/specialist/SpecialistProfilePage").then((m) => ({ default: m.SpecialistProfilePage })),
);
const SpecialistAppointmentsPage = lazy(() =>
  import("../features/specialist/SpecialistAppointmentsPage").then((m) => ({ default: m.SpecialistAppointmentsPage })),
);
const LinkedPatientsListPage = lazy(() =>
  import("../features/specialist/LinkedPatientsPage").then((m) => ({ default: m.LinkedPatientsListPage })),
);
const LinkedPatientDetailPage = lazy(() =>
  import("../features/specialist/LinkedPatientsPage").then((m) => ({ default: m.LinkedPatientDetailPage })),
);
const ClinicalReviewPage = lazy(() =>
  import("../features/specialist/ClinicalReviewPage").then((m) => ({ default: m.ClinicalReviewPage })),
);
const SpecialistForumPage = lazy(() =>
  import("../features/specialist/SpecialistForumPage").then((m) => ({ default: m.SpecialistForumPage })),
);

const AdminDashboard = lazy(() =>
  import("../features/admin/AdminDashboard").then((m) => ({ default: m.AdminDashboard })),
);
const SpecialistQueuePage = lazy(() =>
  import("../features/admin/SpecialistQueuePage").then((m) => ({ default: m.SpecialistQueuePage })),
);
const AdminManagementPage = lazy(() =>
  import("../features/admin/AdminManagementPage").then((m) => ({ default: m.AdminManagementPage })),
);
const AdminAppointmentsPage = lazy(() =>
  import("../features/admin/OversightPages").then((m) => ({ default: m.AdminAppointmentsPage })),
);
const AdminPatientsPage = lazy(() =>
  import("../features/admin/OversightPages").then((m) => ({ default: m.AdminPatientsPage })),
);
const AuditLogsPage = lazy(() =>
  import("../features/admin/AuditLogsPage").then((m) => ({ default: m.AuditLogsPage })),
);
const SetupSuperAdminPage = lazy(() =>
  import("../features/admin/SetupSuperAdminPage").then((m) => ({ default: m.SetupSuperAdminPage })),
);

const NotificationsPage = lazy(() =>
  import("../features/settings/NotificationsPage").then((m) => ({ default: m.NotificationsPage })),
);
const ModerationPage = lazy(() =>
  import("../features/settings/ModerationPage").then((m) => ({ default: m.ModerationPage })),
);
const PaymentsPreviewPage = lazy(() =>
  import("../features/settings/PaymentsPreviewPage").then((m) => ({ default: m.PaymentsPreviewPage })),
);
const LanguagePage = lazy(() =>
  import("../features/settings/LanguagePage").then((m) => ({ default: m.LanguagePage })),
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-ground p-6 max-w-4xl mx-auto">
      <SkeletonList rows={3} />
    </div>
  );
}

export function AppRouter() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/specialists" element={<SpecialistsPage />} />
            <Route path="/forum" element={<ForumListPage />} />
            <Route path="/forum/:id" element={<ForumDetailPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/settings/language" element={<LanguagePage />} />

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/forgot-password" element={<ForgotResetPage />} />
            <Route path="/reset-password" element={<ForgotResetPage />} />
            <Route path="/admin/setup" element={<SetupSuperAdminPage />} />

            {/* Patient */}
            <Route path="/patient" element={<RequireRole roles={["patient"]}><PatientDashboard /></RequireRole>} />
            <Route path="/patient/consent" element={<RequireRole roles={["patient"]}><ConsentPage /></RequireRole>} />
            <Route path="/patient/chat" element={<RequireRole roles={["patient"]}><ChatPage /></RequireRole>} />
            <Route path="/patient/chat/:sessionId" element={<RequireRole roles={["patient"]}><ChatPage /></RequireRole>} />
            <Route path="/patient/assessments" element={<RequireRole roles={["patient"]}><AssessmentsPage /></RequireRole>} />
            <Route path="/patient/book/:specialistId" element={<RequireRole roles={["patient"]}><BookAppointmentPage /></RequireRole>} />
            <Route path="/patient/appointments" element={<RequireRole roles={["patient"]}><PatientAppointmentsPage /></RequireRole>} />
            <Route path="/patient/appointments/:id/pay" element={<RequireRole roles={["patient"]}><PaymentsPreviewPage /></RequireRole>} />
            <Route path="/patient/forum/new" element={<RequireRole roles={["patient", "specialist", "admin"]}><AskQuestionPage /></RequireRole>} />
            <Route path="/patient/profile" element={<RequireRole roles={["patient"]}><PatientProfilePage /></RequireRole>} />
            <Route path="/settings/notifications" element={<RequireRole roles={["patient", "specialist", "admin"]}><NotificationsPage /></RequireRole>} />

            {/* Specialist */}
            <Route path="/specialist" element={<RequireRole roles={["specialist"]}><SpecialistDashboard /></RequireRole>} />
            <Route path="/specialist/profile" element={<RequireRole roles={["specialist"]}><SpecialistProfilePage /></RequireRole>} />
            <Route path="/specialist/appointments" element={<RequireRole roles={["specialist"]}><SpecialistAppointmentsPage /></RequireRole>} />
            <Route path="/specialist/patients" element={<RequireRole roles={["specialist"]}><LinkedPatientsListPage /></RequireRole>} />
            <Route path="/specialist/patients/:id" element={<RequireRole roles={["specialist"]}><LinkedPatientDetailPage /></RequireRole>} />
            <Route path="/specialist/reviews" element={<RequireRole roles={["specialist"]}><ClinicalReviewPage /></RequireRole>} />
            <Route path="/specialist/reviews/:sessionId" element={<RequireRole roles={["specialist"]}><ClinicalReviewPage /></RequireRole>} />
            <Route path="/specialist/forum" element={<RequireRole roles={["specialist"]}><SpecialistForumPage /></RequireRole>} />

            {/* Admin & SuperAdmin */}
            <Route path="/admin" element={<RequireRole roles={["admin"]}><AdminDashboard /></RequireRole>} />
            <Route path="/admin/specialists" element={<RequireRole roles={["admin"]}><SpecialistQueuePage /></RequireRole>} />
            <Route path="/admin/appointments" element={<RequireRole roles={["admin"]}><AdminAppointmentsPage /></RequireRole>} />
            <Route path="/admin/moderation" element={<RequireRole roles={["admin"]}><ModerationPage /></RequireRole>} />
            <Route path="/admin/admins" element={<RequireSuperAdmin><AdminManagementPage /></RequireSuperAdmin>} />
            <Route path="/admin/patients" element={<RequireSuperAdmin><AdminPatientsPage /></RequireSuperAdmin>} />
            <Route path="/admin/audit-logs" element={<RequireSuperAdmin><AuditLogsPage /></RequireSuperAdmin>} />

            {/* Boundaries */}
            <Route path="/403" element={<ForbiddenPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

