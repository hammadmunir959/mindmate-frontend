import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import { PublicShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { OtpInput } from "../../components/ui/OtpInput";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function VerifyOtpPage() {
  useSafeTitle("verifyOtp");
  const location = useLocation();
  const state = (location.state as { email?: string; userType?: "patient" | "specialist" } | null) ?? {};

  const [email, setEmail] = useState(state.email ?? "");
  const [userType, setUserType] = useState<"patient" | "specialist">(state.userType ?? "patient");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (otp.trim().length < 4) {
      setError("Enter the verification code sent to your email.");
      return;
    }
    setBusy(true);
    try {
      await authApi.verifyOtp({ email: email.trim(), otp: otp.trim(), user_type: userType });
      setVerified(true);
    } catch (err) {
      setError(toSafeErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError("Enter your account email first.");
      return;
    }
    setResending(true);
    try {
      await authApi.resendOtp({ email: email.trim(), user_type: userType });
      setInfo("A new verification code has been sent.");
      setCooldown(60);
    } catch (err) {
      setError(toSafeErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-md flex flex-col gap-5">
        <h1 className="font-display text-3xl font-semibold text-ink">Verify your email</h1>

        <Card padding="lg" className="flex flex-col gap-4">
          {verified ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-2.5 text-sage">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-semibold text-ink">Email verified</h2>
                  <p className="text-sm text-ink-2 mt-1">
                    Your email is confirmed. You can now sign in to MindMate.
                  </p>
                </div>
              </div>
              <Link to="/login" className="no-underline">
                <Button variant="primary" className="w-full">
                  Continue to sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="flex flex-col gap-4" noValidate>
              <p className="text-sm text-ink-2">
                Enter the code sent to your inbox. The field stays masked by default.
              </p>

              {error ? (
                <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
                  {error}
                </p>
              ) : null}
              {info ? (
                <p role="status" className="rounded-[10px] border border-sage-line bg-sage-soft px-3.5 py-2.5 text-sm text-sage">
                  {info}
                </p>
              ) : null}

              <Select
                label="Account type"
                value={userType}
                onChange={(e) => setUserType(e.target.value as "patient" | "specialist")}
              >
                <option value="patient">Patient</option>
                <option value="specialist">Specialist</option>
              </Select>
              <Input
                label="Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <OtpInput
                label="Verification code"
                required
                minLength={4}
                maxLength={10}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter code"
              />
              <Button type="submit" variant="primary" size="lg" isLoading={busy}>
                Verify email
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={cooldown > 0 || resending}
                isLoading={resending}
                onClick={handleResend}
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend verification code"}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </PublicShell>
  );
}

