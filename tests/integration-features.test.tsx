import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Providers } from "../src/app/Providers";
import { ClinicalReviewPage } from "../src/features/specialist/ClinicalReviewPage";
import { SpecialistQueuePage } from "../src/features/admin/SpecialistQueuePage";
import { ChatPage } from "../src/features/patient/ChatPage";
import { adminsApi, agentApi, specialistsApi } from "../src/api/endpoints";

describe("Frontend-backend integration wiring", () => {
  it("ChatPage hydrates risk_hold state from GET /agent/sessions/:id/messages", async () => {
    const spy = vi.spyOn(agentApi, "getSessionMessages").mockResolvedValue({
      session_id: "sess_risk_locked",
      is_completed: false,
      review_status: "pending_review",
      risk_hold: true,
      risk_tier: "critical",
      messages: [
        { role: "user", content: "I feel overwhelmed" },
        { role: "assistant", content: "Please reach out for urgent support." },
      ],
    });

    render(
      <MemoryRouter initialEntries={["/patient/chat/sess_risk_locked"]}>
        <Providers>
          <Routes>
            <Route path="/patient/chat/:sessionId" element={<ChatPage />} />
          </Routes>
        </Providers>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/safety pause active/i)).toBeInTheDocument();
    expect(screen.getByText(/I feel overwhelmed/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/write your message to pia/i)).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it("ClinicalReviewPage loads linked screening session queue from GET /specialists/me/reviews", async () => {
    const spy = vi.spyOn(specialistsApi, "listReviews").mockResolvedValue({
      reviews: [
        {
          id: "rev-1",
          session_id: "sess_linked_99",
          patient_id: "pat-1",
          patient_name: "Aisha Noor",
          is_completed: true,
          review_status: "pending_review",
          risk_tier: "high",
          risk_hold: true,
          created_at: "2026-12-22T01:00:00Z",
        },
      ],
      total: 1,
    });

    render(
      <MemoryRouter initialEntries={["/specialist/reviews"]}>
        <Providers>
          <Routes>
            <Route path="/specialist/reviews" element={<ClinicalReviewPage />} />
          </Routes>
        </Providers>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Aisha Noor")).toBeInTheDocument();
    expect(screen.getByText(/Risk hold \(high\)/i)).toBeInTheDocument();
    spy.mockRestore();
  });

  it("SpecialistQueuePage loads pending specialists and updates approval status", async () => {
    const candidate = {
      id: "spec-pending-1",
      first_name: "Bilal",
      last_name: "Khan",
      email: "bilal@clinic.pk",
      phone: "03001112222",
      cnic_number: "35202-0000000-1",
      gender: "male" as const,
      specialist_type: "psychiatrist" as const,
      years_experience: 6,
      city: "Karachi",
      country: "Pakistan",
      address: "Street 1",
      clinic_name: "Care Clinic",
      consultation_fee: 4500,
      bio: null,
      languages_spoken: ["english", "urdu"],
      availability_status: "accepting_new_patients" as const,
      approval_status: "pending" as const,
      account_status: "active" as const,
      is_verified: true,
      created_at: "2026-12-22T00:00:00Z",
      updated_at: "2026-12-22T00:00:00Z",
      education_records: null,
      experience_records: null,
      specialties_in_mental_health: null,
      therapy_methods: null,
      documents: null,
    };
    const listSpy = vi.spyOn(adminsApi, "listSpecialists").mockResolvedValue({
      specialists: [candidate],
      total: 1,
      page: 1,
      page_size: 15,
    });
    const detailSpy = vi.spyOn(specialistsApi, "getById").mockResolvedValue(candidate);
    const approveSpy = vi.spyOn(adminsApi, "setSpecialistApproval").mockResolvedValue({
      id: "spec-pending-1",
      approval_status: "approved",
      is_publicly_available: true,
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Providers>
          <SpecialistQueuePage />
        </Providers>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Dr. Bilal Khan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^review$/i }));
    await user.click(await screen.findByRole("button", { name: /set approved/i }));
    await user.click(await screen.findByRole("button", { name: /confirm update/i }));

    expect(approveSpy).toHaveBeenCalledWith("spec-pending-1", "approved");
    expect(await screen.findByText(/publicly available: yes/i)).toBeInTheDocument();

    listSpy.mockRestore();
    detailSpy.mockRestore();
    approveSpy.mockRestore();
  }, 15000);
});

