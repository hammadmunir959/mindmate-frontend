import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { patientsApi } from "../../api/endpoints";
import type { PatientResponse } from "../../api/types";
import { PatientShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Field";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

function PatientProfileForm({ initial }: { initial: PatientResponse }) {
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState(initial.first_name);
  const [lastName, setLastName] = useState(initial.last_name);
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [country, setCountry] = useState(initial.country ?? "Pakistan");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: () =>
      patientsApi.update(initial.id, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim() || null,
        city: city.trim() || null,
        country: country.trim() || "Pakistan",
      }),
    onSuccess: () => {
      setStatusMsg("Profile updated.");
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["patient", "me"] });
    },
    onError: (err) => {
      setStatusMsg(null);
      setError(toSafeErrorMessage(err));
    },
  });

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={initial.is_verified ? "sage" : "amber"}>
          {initial.is_verified ? "Email verified" : "Email unverified"}
        </Badge>
        <Badge tone="neutral">{humanizeEnum(initial.account_status)}</Badge>
      </div>

      {statusMsg ? (
        <p role="status" className="text-sm text-sage font-medium">
          {statusMsg}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-crisis">
          {error}
        </p>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMutation.mutate();
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          <Input label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <Input label="Country" value={country} onChange={(e) => setCountry(e.target.value)} />
        </div>
        <p className="text-xs text-ink-3">
          Read-only fields: email ({initial.email}), date of birth, and gender.
        </p>
        <div>
          <Button type="submit" variant="primary" isLoading={updateMutation.isPending}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function PatientProfilePage() {
  useSafeTitle("profile");
  const meQuery = useQuery({ queryKey: ["patient", "me"], queryFn: patientsApi.me });

  return (
    <PatientShell title="Profile">
      <div className="max-w-2xl flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Profile &amp; privacy</h1>

        {meQuery.isLoading ? (
          <SkeletonList rows={2} />
        ) : meQuery.isError || !meQuery.data ? (
          <ErrorState message={toSafeErrorMessage(meQuery.error)} onRetry={() => meQuery.refetch()} />
        ) : (
          <>
            <PatientProfileForm key={meQuery.data.id} initial={meQuery.data} />

            <div className="grid gap-3 sm:grid-cols-3">
              <Link to="/patient/consent" className="no-underline">
                <Card className="h-full flex flex-col gap-1 hover:border-sage-line transition-colors">
                  <span className="text-sm font-semibold text-ink">AI Consent</span>
                  <span className="text-xs text-ink-3">History &amp; revoke</span>
                </Card>
              </Link>
              <Link to="/settings/notifications" className="no-underline">
                <Card className="h-full flex flex-col gap-1 hover:border-sage-line transition-colors">
                  <span className="text-sm font-semibold text-ink">Notifications (V2)</span>
                  <span className="text-xs text-ink-3">Reminders &amp; email</span>
                </Card>
              </Link>
              <Link to="/settings/language" className="no-underline">
                <Card className="h-full flex flex-col gap-1 hover:border-sage-line transition-colors">
                  <span className="text-sm font-semibold text-ink">Language &amp; RTL</span>
                  <span className="text-xs text-ink-3">EN / Roman Urdu</span>
                </Card>
              </Link>
            </div>
          </>
        )}
      </div>
    </PatientShell>
  );
}
