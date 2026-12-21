import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { specialistsApi } from "../../api/endpoints";
import type { AvailabilityStatus, SpecialistDetailResponse } from "../../api/types";
import { useAuth } from "../../app/AuthProvider";
import { SpecialistShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select, Textarea } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { AVAILABILITY_STATUSES, LANGUAGES, humanizeEnum } from "../../lib/enums";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";
import { isValidHttpsUrl, toSafeErrorMessage } from "../../lib/sanitize";

function SpecialistProfileForm({
  initial,
  onRequestDelete,
}: {
  initial: SpecialistDetailResponse;
  onRequestDelete: () => void;
}) {
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [clinicName, setClinicName] = useState(initial.clinic_name ?? "");
  const [address, setAddress] = useState(initial.address ?? "");
  const [fee, setFee] = useState(
    initial.consultation_fee !== null && initial.consultation_fee !== undefined
      ? String(initial.consultation_fee)
      : "",
  );
  const [bio, setBio] = useState(initial.bio ?? "");
  const [availability, setAvailability] = useState<AvailabilityStatus>(initial.availability_status);
  const [specialtiesText, setSpecialtiesText] = useState(
    (initial.specialties_in_mental_health ?? []).join(", "),
  );
  const [methodsText, setMethodsText] = useState((initial.therapy_methods ?? []).join(", "));
  const [languages, setLanguages] = useState<string[]>(initial.languages_spoken ?? []);
  const [docsText, setDocsText] = useState((initial.documents ?? []).join("\n"));
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: () => {
      const docs = docsText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      for (const d of docs) {
        if (!isValidHttpsUrl(d)) {
          throw new Error("Every credential document URL must start with https://");
        }
      }
      return specialistsApi.update(initial.id, {
        phone: phone.trim() || null,
        city: city.trim() || null,
        clinic_name: clinicName.trim() || null,
        address: address.trim() || null,
        consultation_fee: fee ? Number(fee) : null,
        bio: bio.trim() || null,
        languages_spoken: languages,
        availability_status: availability,
        specialties_in_mental_health: specialtiesText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        therapy_methods: methodsText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        documents: docs,
      });
    },
    onSuccess: () => {
      setStatusMsg("Profile saved.");
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["specialist", "me", initial.id] });
    },
    onError: (err) => {
      setStatusMsg(null);
      setError(
        err instanceof Error && err.message.startsWith("Every credential")
          ? err.message
          : toSafeErrorMessage(err),
      );
    },
  });

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      {statusMsg ? <p role="status" className="text-sm text-sage font-medium">{statusMsg}</p> : null}
      {error ? <p role="alert" className="text-sm text-crisis">{error}</p> : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMutation.mutate();
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Availability status"
            value={availability}
            onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
          >
            {AVAILABILITY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {humanizeEnum(st)}
              </option>
            ))}
          </Select>
          <Input
            label="Consultation fee (PKR)"
            type="number"
            min={0}
            value={fee}
            onChange={(e) => setFee(e.target.value)}
          />
          <Input label="Phone (private to admin)" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <Input label="Clinic name" value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
          <Input label="Clinic address (private)" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <Textarea label="Biography" value={bio} onChange={(e) => setBio(e.target.value)} />
        <Input
          label="Areas of focus (comma-separated)"
          placeholder="anxiety, depression, trauma"
          value={specialtiesText}
          onChange={(e) => setSpecialtiesText(e.target.value)}
        />
        <Input
          label="Therapy methods (comma-separated)"
          placeholder="CBT, ACT, psychodynamic"
          value={methodsText}
          onChange={(e) => setMethodsText(e.target.value)}
        />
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
                  onClick={() =>
                    setLanguages((prev) =>
                      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
                    )
                  }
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
        <Textarea
          label="Credential document URLs (one https:// URL per line)"
          hint="Direct file upload is not yet available on the backend (gap G-11)."
          value={docsText}
          onChange={(e) => setDocsText(e.target.value)}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line">
          <Button type="submit" variant="primary" isLoading={updateMutation.isPending}>
            Save changes
          </Button>
          <Button type="button" variant="destructive" size="sm" onClick={onRequestDelete}>
            Deactivate profile
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function SpecialistProfilePage() {
  useSafeTitle("profile");
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const id = session?.userId ?? "";

  const query = useQuery({
    queryKey: ["specialist", "me", id],
    queryFn: specialistsApi.me,
    enabled: Boolean(id),
  });

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: () => specialistsApi.remove(id),
    onSuccess: () => {
      logout();
      navigate("/");
    },
    onError: (err) => setDeleteError(toSafeErrorMessage(err)),
  });

  const spec = query.data;
  const isPubliclyAvailable = spec
    ? Boolean(spec.is_verified && spec.approval_status === "approved" && spec.account_status === "active")
    : undefined;

  return (
    <SpecialistShell title="Profile & credentials" isPubliclyAvailable={isPubliclyAvailable}>
      <div className="max-w-2xl flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Profile &amp; credentials</h1>

        {deleteError ? (
          <p role="alert" className="text-sm text-crisis">{deleteError}</p>
        ) : null}

        {query.isLoading ? (
          <SkeletonList rows={2} />
        ) : query.isError || !spec ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : (
          <SpecialistProfileForm
            key={`${spec.id}-${spec.updated_at}`}
            initial={spec}
            onRequestDelete={() => setDeleteOpen(true)}
          />
        )}
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Deactivate your specialist profile?"
        description="Your profile will be archived (soft delete) and removed from the public directory."
        destructive
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="crisis"
            size="sm"
            isLoading={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
          >
            Confirm deactivate
          </Button>
        </div>
      </Modal>
    </SpecialistShell>
  );
}
