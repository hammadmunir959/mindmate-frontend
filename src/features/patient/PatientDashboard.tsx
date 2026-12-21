import { useQuery } from "@tanstack/react-query";
import { Calendar, ClipboardList, MessageCircle, MessageSquare, ShieldCheck, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";
import { appointmentsApi, patientsApi } from "../../api/endpoints";
import { PatientShell } from "../../components/layout/AppShells";
import { ScreeningDisclaimer } from "../../components/domain/ScreeningDisclaimer";
import { AppointmentCard } from "../../components/domain/AppointmentCard";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { SkeletonList } from "../../components/ui/States";
import { useI18n } from "../../i18n/I18nProvider";
import { useSafeTitle } from "../../lib/privacy";

export function PatientDashboard() {
  useSafeTitle("patientHome");
  const { t } = useI18n();

  const meQuery = useQuery({ queryKey: ["patient", "me"], queryFn: patientsApi.me });
  const consentQuery = useQuery({ queryKey: ["patient", "consent"], queryFn: patientsApi.listConsents });
  const apptQuery = useQuery({
    queryKey: ["patient", "appointments", "upcoming"],
    queryFn: () => appointmentsApi.listMine({ status: "approved", page: 1, page_size: 1 }),
  });

  const latestConsent = consentQuery.data?.[0];
  const hasActiveConsent = Boolean(latestConsent?.granted);
  const upcoming = apptQuery.data?.appointments?.[0];

  return (
    <PatientShell title={t("navHome")}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold text-ink">
            {meQuery.data ? `Welcome back, ${meQuery.data.first_name}` : "Welcome back"}
          </h1>
          <p className="text-sm text-ink-2">{t("homeWelcome")}</p>
        </div>

        {!consentQuery.isLoading && !hasActiveConsent ? (
          <Card tone="amber" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-amber shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-ink">AI screening consent needed</h2>
                <p className="text-sm text-ink-2 mt-0.5">
                  Please review the short privacy notice before starting a chat with PIA.
                </p>
              </div>
            </div>
            <Link to="/patient/consent" className="no-underline shrink-0">
              <Button variant="primary" size="sm">
                Review &amp; consent
              </Button>
            </Link>
          </Card>
        ) : null}

        <Card tone="sage" padding="lg" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-2xl font-semibold text-ink">{t("talkWithPia")}</h2>
            <p className="text-sm text-ink-2 max-w-prose">
              Share what you have been experiencing at your own pace. You can skip any question or
              pause anytime.
            </p>
          </div>
          <ScreeningDisclaimer />
          <div className="flex flex-wrap gap-2.5">
            <Link to={hasActiveConsent ? "/patient/chat" : "/patient/consent"} className="no-underline">
              <Button variant="primary">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Start check-in
              </Button>
            </Link>
            <Link to="/patient/assessments" className="no-underline">
              <Button variant="secondary">Past check-ins</Button>
            </Link>
          </div>
        </Card>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">Upcoming approved visit</h2>
          {apptQuery.isLoading ? (
            <SkeletonList rows={1} />
          ) : upcoming ? (
            <AppointmentCard
              appointment={upcoming}
              label={upcoming.specialist_name ?? "Approved consultation"}
              actions={
                <Link to="/patient/appointments" className="no-underline">
                  <Button size="sm" variant="secondary">
                    Manage appointments
                  </Button>
                </Link>
              }
            />
          ) : (
            <Card tone="sunk" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-ink-2">No approved upcoming appointments yet.</p>
              <Link to="/specialists" className="no-underline">
                <Button size="sm" variant="secondary">
                  Browse specialists
                </Button>
              </Link>
            </Card>
          )}
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: "/patient/assessments", label: "Assessment history", desc: "Safe summaries", icon: ClipboardList },
            { to: "/specialists", label: "Find a specialist", desc: "Verified directory", icon: Stethoscope },
            { to: "/patient/appointments", label: "My appointments", desc: "Pending & approved", icon: Calendar },
            { to: "/patient/forum/new", label: "Ask anonymously", desc: "Community Q&A", icon: MessageSquare },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <Link key={tile.to} to={tile.to} className="no-underline">
                <Card className="h-full flex flex-col gap-2 hover:border-sage-line transition-colors">
                  <Icon className="h-5 w-5 text-sage" aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink">{tile.label}</span>
                  <span className="text-xs text-ink-3">{tile.desc}</span>
                </Card>
              </Link>
            );
          })}
        </section>
      </div>
    </PatientShell>
  );
}

