import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AssessmentCard } from "../src/components/domain/AssessmentCard";
import { AppointmentCard } from "../src/components/domain/AppointmentCard";
import { ForumQuestionCard } from "../src/components/domain/ForumQuestionCard";
import { LimitedPatientViewCard } from "../src/components/domain/LimitedPatientView";
import { SpecialistCard } from "../src/components/domain/SpecialistCard";
import type {
  AppointmentResponse,
  ForumQuestionResponse,
  PatientSafeSummary,
  PatientSpecialistView,
  SpecialistListResponse,
} from "../src/api/types";

describe("Privacy and role isolation boundaries", () => {
  it("AssessmentCard strictly hides raw clinical diagnosis fields (D22-07)", () => {
    const pollutedPayload = {
      id: "11111111-1111-1111-1111-111111111111",
      session_id: "sess_abc123456789",
      is_completed: true,
      review_status: "pending_review",
      risk_tier: "none",
      risk_hold: false,
      interview_summary: "Patient reported poor sleep and fatigue.",
      recommended_specialists: null,
      // Accidental extra sensitive fields:
      diagnoser_results: "SECRET_DIFFERENTIAL_MDD",
      treatment_plan: "SECRET_TREATMENT_PLAN",
      clinical_report: "SECRET_CLINICAL_REPORT",
      evidence_ledger: "SECRET_EVIDENCE_F32.9",
    } as PatientSafeSummary;

    render(
      <MemoryRouter>
        <AssessmentCard item={pollutedPayload} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Patient reported poor sleep/i)).toBeInTheDocument();
    expect(screen.queryByText(/SECRET_DIFFERENTIAL_MDD/)).not.toBeInTheDocument();
    expect(screen.queryByText(/SECRET_TREATMENT_PLAN/)).not.toBeInTheDocument();
    expect(screen.queryByText(/SECRET_CLINICAL_REPORT/)).not.toBeInTheDocument();
    expect(screen.queryByText(/SECRET_EVIDENCE_F32\.9/)).not.toBeInTheDocument();
  });

  it("ForumQuestionCard masks anonymous author id and user_type (D21-30)", () => {
    const anonQuestion: ForumQuestionResponse = {
      id: "22222222-2222-2222-2222-222222222222",
      title: "Coping with exam stress",
      content: "Looking for advice on winding down before exams.",
      category: "stress",
      is_anonymous: true,
      user_id: "LEAKED_USER_ID_999",
      user_type: "patient",
      author_name: "Ali SecretName",
      created_at: "2026-12-22T00:00:00Z",
      answers: [],
    };

    render(
      <MemoryRouter>
        <ForumQuestionCard question={anonQuestion} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Anonymous")).toBeInTheDocument();
    expect(screen.queryByText(/LEAKED_USER_ID_999/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ali SecretName/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\bpatient\b/i)).not.toBeInTheDocument();
  });

  it("SpecialistCard never renders contact details or CNIC", () => {
    const pollutedSpecialist = {
      id: "33333333-3333-3333-3333-333333333333",
      first_name: "Amina",
      last_name: "Raza",
      specialist_type: "psychologist",
      years_experience: 7,
      city: "Lahore",
      country: "Pakistan",
      clinic_name: "Calm Clinic",
      consultation_fee: 3000,
      bio: "Bio text",
      availability_status: "accepting_new_patients",
      is_verified: true,
      specialties_in_mental_health: ["anxiety"],
      therapy_methods: ["CBT"],
      email: "private@clinic.pk",
      phone: "0300-9999999",
      cnic_number: "35202-1234567-1",
    } as SpecialistListResponse;

    render(<SpecialistCard specialist={pollutedSpecialist} />);

    expect(screen.getByText("Dr. Amina Raza")).toBeInTheDocument();
    expect(screen.queryByText(/private@clinic\.pk/)).not.toBeInTheDocument();
    expect(screen.queryByText(/0300-9999999/)).not.toBeInTheDocument();
    expect(screen.queryByText(/35202-1234567-1/)).not.toBeInTheDocument();
  });

  it("LimitedPatientViewCard hides email, phone, and DOB from specialists", () => {
    const pollutedPatient = {
      id: "44444444-4444-4444-4444-444444444444",
      first_name: "Zain",
      last_name: "Ahmed",
      gender: "male",
      city: "Karachi",
      country: "Pakistan",
      account_status: "active",
      email: "zain-secret@example.com",
      phone: "0312-8888888",
      date_of_birth: "1998-04-12",
    } as PatientSpecialistView;

    render(<LimitedPatientViewCard patient={pollutedPatient} />);

    expect(screen.getByText("Zain Ahmed")).toBeInTheDocument();
    expect(screen.queryByText(/zain-secret@example\.com/)).not.toBeInTheDocument();
    expect(screen.queryByText(/0312-8888888/)).not.toBeInTheDocument();
    expect(screen.queryByText(/1998-04-12/)).not.toBeInTheDocument();
  });

  it("AppointmentCard shows meeting link ONLY for approved online HTTPS sessions", () => {
    const base: AppointmentResponse = {
      id: "55555555-5555-5555-5555-555555555555",
      patient_id: "p1",
      specialist_id: "s1",
      assessment_session_id: null,
      scheduled_at: "2026-12-25T12:00:00Z",
      duration_minutes: 60,
      appointment_type: "online",
      reason: "Initial consult",
      status: "pending",
      meeting_link: "https://meet.jit.si/MindMate-secret",
      created_at: "2026-12-22T00:00:00Z",
      updated_at: "2026-12-22T00:00:00Z",
    };

    const { rerender } = render(<AppointmentCard appointment={base} label="Visit" />);
    expect(screen.queryByText(/Join video session/i)).not.toBeInTheDocument();

    rerender(
      <AppointmentCard
        appointment={{ ...base, status: "approved", meeting_link: "javascript:alert(1)" }}
        label="Visit"
      />,
    );
    expect(screen.queryByText(/Join video session/i)).not.toBeInTheDocument();

    rerender(
      <AppointmentCard appointment={{ ...base, status: "approved" }} label="Visit" />,
    );
    expect(screen.getByText(/Join video session/i)).toBeInTheDocument();
  });
});

