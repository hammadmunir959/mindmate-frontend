import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Providers } from "../src/app/Providers";
import { VerifyOtpPage } from "../src/features/auth/VerifyOtpPage";
import { ApiError, toSafeErrorMessage } from "../src/lib/sanitize";
import { authApi } from "../src/api/endpoints";

describe("Auth, OTP masking, and safe errors", () => {
  it("masks OTP input by default and supports toggling reveal", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Providers>
          <VerifyOtpPage />
        </Providers>
      </MemoryRouter>,
    );

    const input = screen.getByLabelText(/verification code/i);
    expect(input).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: /show code/i }));
    expect(input).toHaveAttribute("type", "text");
  });

  it("starts cooldown after resending OTP", async () => {
    const spy = vi.spyOn(authApi, "resendOtp").mockResolvedValue({ message: "Verification OTP sent." });
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={[{ pathname: "/verify-otp", state: { email: "a@b.com", userType: "patient" } }]}>
        <Providers>
          <VerifyOtpPage />
        </Providers>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: /resend verification code/i }));
    expect(spy).toHaveBeenCalledWith({ email: "a@b.com", user_type: "patient" });
    expect(await screen.findByRole("button", { name: /resend code in 60s/i })).toBeDisabled();
    spy.mockRestore();
  });

  it("never leaks raw 500 exception strings", () => {
    const msg = toSafeErrorMessage(new ApiError(500, "Traceback: psycopg2 OperationalError secret"));
    expect(msg).not.toMatch(/Traceback|psycopg2|secret/i);
    expect(msg).toMatch(/trouble responding/i);
  });
});

