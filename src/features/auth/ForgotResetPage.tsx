import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import { PublicShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { OtpInput } from "../../components/ui/OtpInput";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function ForgotResetPage() {
  useSafeTitle("resetPassword");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [userType, setUserType] = useState<"patient" | "specialist">("patient");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim(), user_type: userType });
      setMessage(res.message);
      setStep("reset");
    } catch (err) {
      setError(toSafeErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const resetPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        new_password: newPassword,
        user_type: userType,
      });
      setStep("done");
    } catch (err) {
      setError(toSafeErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-md flex flex-col gap-5">
        <h1 className="font-display text-3xl font-semibold text-ink">
          {step === "reset" ? "Set new password" : "Reset password"}
        </h1>

        <Card padding="lg" className="flex flex-col gap-4">
          {error ? (
            <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
              {error}
            </p>
          ) : null}

          {step === "request" ? (
            <form onSubmit={requestOtp} className="flex flex-col gap-4">
              <p className="text-sm text-ink-2">
                Enter your account email. If an account exists, we will send a single-use reset code.
              </p>
              <Select
                label="Account type"
                value={userType}
                onChange={(e) => setUserType(e.target.value as "patient" | "specialist")}
              >
                <option value="patient">Patient</option>
                <option value="specialist">Specialist</option>
              </Select>
              <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button type="submit" variant="primary" size="lg" isLoading={busy}>
                Send reset code
              </Button>
            </form>
          ) : step === "reset" ? (
            <form onSubmit={resetPwd} className="flex flex-col gap-4">
              {message ? (
                <p role="status" className="rounded-[10px] border border-sage-line bg-sage-soft px-3.5 py-2.5 text-sm text-sage">
                  {message}
                </p>
              ) : null}
              <OtpInput label="Reset OTP" required value={otp} onChange={(e) => setOtp(e.target.value)} />
              <Input
                label="New password"
                type="password"
                minLength={8}
                required
                hint="At least 8 characters."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" variant="primary" size="lg" isLoading={busy}>
                Update password
              </Button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-ink">Your password has been updated successfully.</p>
              <Link to="/login" className="no-underline">
                <Button variant="primary" className="w-full">
                  Sign in
                </Button>
              </Link>
            </div>
          )}

          <Link to="/login" className="text-center text-sm text-sage no-underline hover:underline">
            Back to sign in
          </Link>
        </Card>
      </div>
    </PublicShell>
  );
}

