import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { specialistsApi } from "../../api/endpoints";
import type { SpecialistListResponse } from "../../api/types";
import { PublicShell } from "../../components/layout/AppShells";
import { SpecialistCard } from "../../components/domain/SpecialistCard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { AVAILABILITY_STATUSES, SPECIALIST_TYPES, humanizeEnum } from "../../lib/enums";
import { formatPkr } from "../../lib/pkt";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function SpecialistsPage() {
  useSafeTitle("specialists");
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [selected, setSelected] = useState<SpecialistListResponse | null>(null);

  const query = useQuery({
    queryKey: ["public", "specialists", "all"],
    queryFn: () => specialistsApi.listPublic({ skip: 0, limit: 100 }),
  });

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const s of query.data ?? []) {
      if (s.city) set.add(s.city);
    }
    return Array.from(set).sort();
  }, [query.data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const feeCap = maxFee ? Number(maxFee) : null;

    return (query.data ?? []).filter((s) => {
      if (typeFilter && s.specialist_type !== typeFilter) return false;
      if (cityFilter && s.city !== cityFilter) return false;
      if (availabilityFilter && s.availability_status !== availabilityFilter) return false;
      if (feeCap !== null && Number.isFinite(feeCap) && (s.consultation_fee ?? 0) > feeCap) {
        return false;
      }
      if (q) {
        const hay = [
          s.first_name,
          s.last_name,
          s.city,
          s.clinic_name,
          s.specialist_type,
          ...(s.specialties_in_mental_health ?? []),
          ...(s.therapy_methods ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query.data, search, typeFilter, cityFilter, availabilityFilter, maxFee]);

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("");
    setCityFilter("");
    setAvailabilityFilter("");
    setMaxFee("");
  };

  return (
    <PublicShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            Specialist directory
          </h1>
          <p className="text-sm text-ink-2 max-w-prose">
            Only verified, active, admin-approved specialists appear here. Personal contact details
            stay private until your appointment is booked and approved.
          </p>
        </div>

        <Card tone="sunk" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            label="Search"
            placeholder="Name, clinic, therapy..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Specialist type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All types</option>
            {SPECIALIST_TYPES.map((t) => (
              <option key={t} value={t}>
                {humanizeEnum(t)}
              </option>
            ))}
          </Select>
          <Select label="City" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
          <Select
            label="Availability"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
          >
            <option value="">Any status</option>
            {AVAILABILITY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {humanizeEnum(st)}
              </option>
            ))}
          </Select>
          <Input
            label="Max fee (PKR)"
            type="number"
            min={0}
            placeholder="e.g. 5000"
            value={maxFee}
            onChange={(e) => setMaxFee(e.target.value)}
          />
        </Card>

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState
            message={toSafeErrorMessage(query.error, "Could not load specialists right now.")}
            onRetry={() => query.refetch()}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No specialists match these filters"
            description="Try clearing a filter or broadening your search."
            action={
              <Button size="sm" onClick={resetFilters}>
                Reset filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((spec) => (
              <SpecialistCard
                key={spec.id}
                specialist={spec}
                onViewDetails={setSelected}
                onBook={(s) => navigate(`/patient/book/${s.id}`, { state: { specialist: s } })}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `Dr. ${selected.first_name} ${selected.last_name}` : ""}
        description={
          selected
            ? `${humanizeEnum(selected.specialist_type)}${selected.city ? ` in ${selected.city}` : ""}`
            : undefined
        }
      >
        {selected ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {selected.is_verified ? <Badge tone="sage">Verified</Badge> : null}
              <Badge tone="neutral">{formatPkr(selected.consultation_fee)}</Badge>
              <Badge
                tone={
                  selected.availability_status === "accepting_new_patients" ? "sage" : "amber"
                }
              >
                {humanizeEnum(selected.availability_status)}
              </Badge>
            </div>

            {selected.bio ? (
              <p className="text-sm text-ink-2 leading-relaxed">{selected.bio}</p>
            ) : (
              <p className="text-sm text-ink-3">No biography added yet.</p>
            )}

            {selected.clinic_name ? (
              <p className="text-sm text-ink">
                <span className="font-medium">Clinic:</span> {selected.clinic_name}
              </p>
            ) : null}

            {selected.specialties_in_mental_health?.length ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-3">Areas of focus</span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.specialties_in_mental_health.map((item) => (
                    <Badge key={item} tone="neutral">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            {selected.therapy_methods?.length ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-3">Therapy methods</span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.therapy_methods.map((item) => (
                    <Badge key={item} tone="slate">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={selected.availability_status !== "accepting_new_patients"}
                onClick={() => {
                  const spec = selected;
                  setSelected(null);
                  navigate(`/patient/book/${spec.id}`, { state: { specialist: spec } });
                }}
              >
                Book visit
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </PublicShell>
  );
}

