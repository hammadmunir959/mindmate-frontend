import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Providers } from "../src/app/Providers";
import { ApprovalGateBanner } from "../src/components/domain/ApprovalGateBanner";
import { ChatPage } from "../src/features/patient/ChatPage";
import * as sse from "../src/api/sse";
import type { SpecialistDetailResponse } from "../src/api/types";

describe("Chat crisis lock and specialist approval gate", () => {
  it("keeps document title neutral and locks chat composer on escalation SSE event", async () => {
    const spy = vi.spyOn(sse, "streamAgentChat").mockImplementation(async (opts) => {
      opts.onEvent({
        content: "Please reach out for urgent support.",
        escalation: { level: "critical", reason: "Deterministic crisis match", detected_at_turn: 1 },
      });
      opts.onDone();
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Providers>
          <ChatPage />
        </Providers>
      </MemoryRouter>,
    );

    expect(document.title).toBe("Check-in | MindMate");

    const box = screen.getByLabelText(/write your message to pia/i);
    await user.type(box, "I need help");
    await user.click(screen.getByRole("button", { name: /^send$/i }));

    expect(await screen.findByText(/safety pause active/i)).toBeInTheDocument();
    expect(screen.getByText(/0311-7786264/)).toBeInTheDocument();
    expect(screen.getByText(/0304-111-1741/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/write your message to pia/i)).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it("shows approval checklist for pending specialists (D-22)", () => {
    const pendingSpec: SpecialistDetailResponse = {
      id: "spec-1",
      first_name: "Sara",
      last_name: "Malik",
      email: "sara@example.com",
      phone: null,
      cnic_number: null,
      gender: "female",
      specialist_type: "psychologist",
      years_experience: 4,
      city: "Lahore",
      country: "Pakistan",
      address: null,
      clinic_name: null,
      consultation_fee: 3000,
      bio: null,
      languages_spoken: ["english"],
      availability_status: "accepting_new_patients",
      approval_status: "pending",
      account_status: "active",
      is_verified: true,
      created_at: "2026-12-22T00:00:00Z",
      updated_at: "2026-12-22T00:00:00Z",
      education_records: null,
      experience_records: null,
      specialties_in_mental_health: null,
      therapy_methods: null,
      documents: null,
    };

    render(
      <MemoryRouter>
        <ApprovalGateBanner specialist={pendingSpec} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/approval checklist/i)).toBeInTheDocument();
    expect(screen.getByText(/pending/i)).toBeInTheDocument();
  });
});

