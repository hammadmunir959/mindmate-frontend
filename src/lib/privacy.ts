/**
 * Static document title allow-list so clinical text, symptoms, or patient names
 * can never leak into browser history, tabs, or telemetry.
 */
import { useEffect } from "react";

const SAFE_TITLES: Record<string, string> = {
  home: "MindMate — Mental Health Screening",
  specialists: "Specialists | MindMate",
  forum: "Forum | MindMate",
  forumDetail: "Discussion | MindMate",
  support: "Support | MindMate",
  login: "Sign In | MindMate",
  register: "Create Account | MindMate",
  verifyOtp: "Verify Email | MindMate",
  resetPassword: "Reset Password | MindMate",
  patientHome: "Home | MindMate",
  consent: "Privacy Consent | MindMate",
  chat: "Check-in | MindMate",
  assessments: "History | MindMate",
  book: "Book Visit | MindMate",
  appointments: "Appointments | MindMate",
  askForum: "Ask Question | MindMate",
  profile: "Profile | MindMate",
  specialistHome: "Dashboard | MindMate",
  patients: "Patients | MindMate",
  review: "Clinical Review | MindMate",
  forumQueue: "Forum Queue | MindMate",
  adminHome: "Admin | MindMate",
  specialistQueue: "Approvals | MindMate",
  admins: "Admins | MindMate",
  oversight: "Oversight | MindMate",
  auditLogs: "Audit Logs | MindMate",
  setup: "Setup | MindMate",
  notifications: "Notifications | MindMate",
  moderation: "Moderation | MindMate",
  payments: "Payments | MindMate",
  language: "Language | MindMate",
  status: "Status | MindMate",
};

export type SafeTitleKey = keyof typeof SAFE_TITLES;

export function useSafeTitle(key: SafeTitleKey): void {
  useEffect(() => {
    document.title = SAFE_TITLES[key] ?? "MindMate";
  }, [key]);
}

