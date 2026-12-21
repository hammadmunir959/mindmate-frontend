import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { UserType } from "../../api/types";
import { useAuth } from "../../app/AuthProvider";
import { PublicShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Field";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  useSafeTitle("login");
  const { login, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState<UserType>("patient");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    clearSessionExpiredMessage();
    try {
      const session = await login({ email: data.email.trim(), password: data.password, user_type: role });
      const from = (location.state as { from?: string } | null)?.from;
      if (from && from.startsWith(`/${session.userType}`)) {
        navigate(from, { replace: true });
        return;
      }
      navigate(
        session.userType === "patient"
          ? "/patient"
          : session.userType === "specialist"
            ? "/specialist"
            : "/admin",
        { replace: true },
      );
    } catch (err) {
      setServerError(toSafeErrorMessage(err));
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-md flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">Sign in</h1>
          <p className="text-sm text-ink-2">Choose your account role to continue.</p>
        </div>

        <Card padding="lg" className="flex flex-col gap-5">
          {sessionExpiredMessage ? (
            <div role="alert" className="rounded-[10px] border border-amber-line bg-amber-soft px-3.5 py-2.5 text-sm text-ink">
              {sessionExpiredMessage}
            </div>
          ) : null}

          {serverError ? (
            <div role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
              {serverError}
            </div>
          ) : null}

          <div className="grid grid-cols-3 rounded-[10px] border border-line-strong bg-surface-sunk p-1" role="group" aria-label="Account role">
            {(["patient", "specialist", "admin"] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={role === r}
                onClick={() => setRole(r)}
                className={cn(
                  "min-h-10 rounded-[8px] text-sm font-medium capitalize cursor-pointer transition-colors",
                  role === r ? "bg-surface text-ink border border-line" : "text-ink-2 hover:text-ink",
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              error={errors.password?.message}
              {...register("password")}
            />
            <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-line text-sm">
            <Link to="/forgot-password" className="text-sage no-underline hover:underline">
              Forgot password?
            </Link>
            <Link to="/register" className="text-sage font-medium no-underline hover:underline">
              Create account
            </Link>
          </div>
          <div className="text-center text-xs text-ink-3">
            Need to confirm an email code?{" "}
            <Link to="/verify-otp" className="text-ink-2 underline">
              Verify OTP
            </Link>
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}

