import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { patientsApi, specialistsApi } from "../../api/endpoints";
import { PublicShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select, Textarea } from "../../components/ui/Field";
import { cn } from "../../lib/cn";
import { GENDERS, LANGUAGES, SPECIALIST_TYPES, humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

const patientSchema = z.object({
  first_name: z.string().min(1, "First name is required.").max(100),
  last_name: z.string().min(1, "Last name is required.").max(100),
  email: z.string().email("Enter a valid email address."),
  date_of_birth: z.string().min(1, "Date of birth is required."),
  gender: z.enum(GENDERS),
  phone: z.string().max(20).optional(),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const specialistSchema = z.object({
  first_name: z.string().min(1, "First name is required.").max(100),
  last_name: z.string().min(1, "Last name is required.").max(100),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().max(20).optional(),
  cnic_number: z.string().max(15).optional(),
  gender: z.enum(GENDERS),
  specialist_type: z.enum(SPECIALIST_TYPES),
  years_experience: z
    .string()
    .optional()
    .refine((v) => !v || (Number(v) >= 0 && Number(v) <= 70), "Enter 0–70 years."),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  clinic_name: z.string().max(200).optional(),
  address: z.string().optional(),
  consultation_fee: z
    .string()
    .optional()
    .refine((v) => !v || Number(v) >= 0, "Fee cannot be negative."),
  bio: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type PatientForm = z.infer<typeof patientSchema>;
type SpecialistForm = z.infer<typeof specialistSchema>;

export function RegisterPage() {
  useSafeTitle("register");
  const navigate = useNavigate();
  const [tab, setTab] = useState<"patient" | "specialist">("patient");
  const [specStep, setSpecStep] = useState<1 | 2>(1);
  const [languages, setLanguages] = useState<string[]>(["english", "urdu"]);
  const [serverError, setServerError] = useState<string | null>(null);

  const patientForm = useForm<PatientForm>({
    resolver: zodResolver(patientSchema),
    defaultValues: { gender: "prefer_not_to_say", country: "Pakistan" },
  });

  const specialistForm = useForm<SpecialistForm>({
    resolver: zodResolver(specialistSchema),
    defaultValues: {
      gender: "prefer_not_to_say",
      specialist_type: "psychologist",
      years_experience: "0",
      country: "Pakistan",
    },
  });

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
    );
  };

  const onPatientSubmit = async (data: PatientForm) => {
    setServerError(null);
    try {
      await patientsApi.register({
        ...data,
        email: data.email.trim(),
        phone: data.phone || null,
        city: data.city || null,
        country: data.country || "Pakistan",
      });
      navigate("/verify-otp", { state: { email: data.email.trim(), userType: "patient" } });
    } catch (err) {
      setServerError(toSafeErrorMessage(err));
    }
  };

  const onSpecialistSubmit = async (data: SpecialistForm) => {
    setServerError(null);
    try {
      await specialistsApi.register({
        ...data,
        email: data.email.trim(),
        phone: data.phone || null,
        cnic_number: data.cnic_number || null,
        city: data.city || null,
        country: data.country || "Pakistan",
        clinic_name: data.clinic_name || null,
        address: data.address || null,
        bio: data.bio || null,
        years_experience: data.years_experience ? Number(data.years_experience) : 0,
        consultation_fee:
          data.consultation_fee && data.consultation_fee.trim() !== ""
            ? Number(data.consultation_fee)
            : null,
        languages_spoken: languages,
      });
      navigate("/verify-otp", { state: { email: data.email.trim(), userType: "specialist" } });
    } catch (err) {
      setServerError(toSafeErrorMessage(err));
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">Create an account</h1>
          <p className="text-sm text-ink-2">
            We will send a one-time code to verify your email address.
          </p>
        </div>

        <Card padding="lg" className="flex flex-col gap-5">
          <div className="grid grid-cols-2 rounded-[10px] border border-line-strong bg-surface-sunk p-1" role="group" aria-label="Account type">
            {(["patient", "specialist"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tab === t}
                onClick={() => {
                  setTab(t);
                  setServerError(null);
                }}
                className={cn(
                  "min-h-10 rounded-[8px] text-sm font-medium capitalize cursor-pointer transition-colors",
                  tab === t ? "bg-surface text-ink border border-line" : "text-ink-2 hover:text-ink",
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {serverError ? (
            <div role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
              {serverError}
            </div>
          ) : null}

          {tab === "patient" ? (
            <form onSubmit={patientForm.handleSubmit(onPatientSubmit)} className="flex flex-col gap-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="First name" required error={patientForm.formState.errors.first_name?.message} {...patientForm.register("first_name")} />
                <Input label="Last name" required error={patientForm.formState.errors.last_name?.message} {...patientForm.register("last_name")} />
                <Input label="Email" type="email" autoComplete="email" required error={patientForm.formState.errors.email?.message} {...patientForm.register("email")} />
                <Input label="Date of birth" type="date" required hint="Under-18 guidance pending policy review (P-11)." error={patientForm.formState.errors.date_of_birth?.message} {...patientForm.register("date_of_birth")} />
                <Select label="Gender" required {...patientForm.register("gender")}>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>{humanizeEnum(g)}</option>
                  ))}
                </Select>
                <Input label="Phone (optional)" placeholder="03XX-XXXXXXX" {...patientForm.register("phone")} />
                <Input label="City (optional)" placeholder="Lahore" {...patientForm.register("city")} />
                <Input label="Country" {...patientForm.register("country")} />
              </div>
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                required
                hint="At least 8 characters."
                error={patientForm.formState.errors.password?.message}
                {...patientForm.register("password")}
              />
              <Button type="submit" variant="primary" size="lg" isLoading={patientForm.formState.isSubmitting}>
                Create patient account
              </Button>
            </form>
          ) : (
            <form onSubmit={specialistForm.handleSubmit(onSpecialistSubmit)} className="flex flex-col gap-4" noValidate>
              <p className="text-xs text-ink-3">
                Step {specStep} of 2 — {specStep === 1 ? "Account details" : "Practice profile"}
              </p>

              {specStep === 1 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="First name" required error={specialistForm.formState.errors.first_name?.message} {...specialistForm.register("first_name")} />
                  <Input label="Last name" required error={specialistForm.formState.errors.last_name?.message} {...specialistForm.register("last_name")} />
                  <Input label="Email" type="email" required error={specialistForm.formState.errors.email?.message} {...specialistForm.register("email")} />
                  <Input label="Phone (optional)" placeholder="03XX-XXXXXXX" {...specialistForm.register("phone")} />
                  <Input label="CNIC (admin-only, masked)" type="password" hint="Never shown to patients or public." {...specialistForm.register("cnic_number")} />
                  <Select label="Gender" {...specialistForm.register("gender")}>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>{humanizeEnum(g)}</option>
                    ))}
                  </Select>
                  <div className="sm:col-span-2">
                    <Input label="Password" type="password" required hint="At least 8 characters." error={specialistForm.formState.errors.password?.message} {...specialistForm.register("password")} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select label="Specialist type" {...specialistForm.register("specialist_type")}>
                      {SPECIALIST_TYPES.map((t) => (
                        <option key={t} value={t}>{humanizeEnum(t)}</option>
                      ))}
                    </Select>
                    <Input label="Years of experience" type="number" min={0} {...specialistForm.register("years_experience")} />
                    <Input label="Clinic name" {...specialistForm.register("clinic_name")} />
                    <Input label="Consultation fee (PKR)" type="number" min={0} {...specialistForm.register("consultation_fee")} />
                    <Input label="City" {...specialistForm.register("city")} />
                    <Input label="Country" {...specialistForm.register("country")} />
                  </div>
                  <Input label="Clinic address (private to admin)" {...specialistForm.register("address")} />
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-medium text-ink">Languages spoken</span>
                    <div className="flex flex-wrap gap-2">
                      {LANGUAGES.map((lang) => {
                        const selected = languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleLanguage(lang)}
                            className={cn(
                              "min-h-9 rounded-full border px-3.5 text-sm font-medium cursor-pointer transition-colors",
                              selected ? "bg-sage border-sage text-on-sage" : "bg-surface border-line-strong text-ink-2",
                            )}
                          >
                            {humanizeEnum(lang)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <Textarea label="Short biography" placeholder="Describe your approach and training..." {...specialistForm.register("bio")} />
                  <p className="rounded-[10px] border border-amber-line bg-amber-soft px-3.5 py-2.5 text-xs text-ink">
                    After verifying your email, an admin reviews your credentials before your
                    profile appears publicly or accepts bookings.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                {specStep === 2 ? (
                  <Button variant="secondary" onClick={() => setSpecStep(1)}>
                    Back
                  </Button>
                ) : (
                  <span />
                )}
                {specStep === 1 ? (
                  <Button variant="primary" onClick={() => setSpecStep(2)}>
                    Continue to practice details
                  </Button>
                ) : (
                  <Button type="submit" variant="primary" isLoading={specialistForm.formState.isSubmitting}>
                    Register specialist account
                  </Button>
                )}
              </div>
            </form>
          )}

          <p className="text-center text-sm text-ink-2 pt-3 border-t border-line">
            Already have an account?{" "}
            <Link to="/login" className="text-sage font-medium no-underline hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </PublicShell>
  );
}

