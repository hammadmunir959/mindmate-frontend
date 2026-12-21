import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PhoneCall } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { forumApi, specialistsApi } from "../../api/endpoints";
import { PublicShell } from "../../components/layout/AppShells";
import { ScreeningDisclaimer } from "../../components/domain/ScreeningDisclaimer";
import { SpecialistCard } from "../../components/domain/SpecialistCard";
import { ForumQuestionCard } from "../../components/domain/ForumQuestionCard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { useI18n } from "../../i18n/I18nProvider";
import { useSafeTitle } from "../../lib/privacy";

export function LandingPage() {
  useSafeTitle("home");
  const { t } = useI18n();
  const navigate = useNavigate();

  const specialistsQuery = useQuery({
    queryKey: ["public", "specialists", "preview"],
    queryFn: () => specialistsApi.listPublic({ skip: 0, limit: 3 }),
  });

  const forumQuery = useQuery({
    queryKey: ["public", "forum", "preview"],
    queryFn: () => forumApi.listQuestions({ page: 1, page_size: 3 }),
  });

  const specialists = specialistsQuery.data ?? [];
  const questions = forumQuery.data?.questions ?? [];

  return (
    <PublicShell>
      <div className="flex flex-col gap-14">
        {/* Urgent crisis support strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-crisis-line bg-crisis-soft px-4 py-3 text-sm">
          <div className="flex items-center gap-2.5 text-ink">
            <PhoneCall className="h-4 w-4 text-crisis shrink-0" aria-hidden="true" />
            <span>
              <strong>{t("urgentBanner")}</strong>{" "}
              <span className="text-ink-2">Rescue 1122 / Police 15, Umang 0311-7786264</span>
            </span>
          </div>
          <Link
            to="/support"
            className="font-semibold text-crisis no-underline hover:underline whitespace-nowrap"
          >
            {t("viewHelplines")}
          </Link>
        </div>

        {/* Hero */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <h1 className="font-display text-4xl sm:text-[52px] leading-[1.08] font-semibold text-ink">
              {t("heroHeadline")}
            </h1>
            <p className="text-lg text-ink-2 max-w-[52ch] leading-relaxed">
              {t("heroSub")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" size="lg" onClick={() => navigate("/register")}>
                {t("startScreening")}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate("/specialists")}>
                {t("browseSpecialists")}
              </Button>
            </div>
            <ScreeningDisclaimer />
          </div>

          <div className="lg:col-span-6">
            <Card padding="lg" className="flex flex-col gap-4 bg-surface">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                <span className="text-sm font-semibold text-ink">PIA screening check-in</span>
                <Badge tone="sage">Private session</Badge>
              </div>
              <div className="flex flex-col gap-3">
                <div className="self-start max-w-[88%] rounded-[14px] rounded-ss-sm border border-line bg-surface-sunk px-4 py-3 text-sm text-ink">
                  Take your time. What has felt heaviest for you over the past couple of weeks?
                </div>
                <div className="self-end max-w-[88%] rounded-[14px] rounded-se-sm border border-sage-line bg-sage-soft px-4 py-3 text-sm text-ink">
                  Sleep has been difficult and I feel drained during the day.
                </div>
                <div className="self-start max-w-[88%] rounded-[14px] rounded-ss-sm border border-line bg-surface-sunk px-4 py-3 text-sm text-ink">
                  Thank you for sharing that. Roughly when did those sleep changes begin?
                </div>
              </div>
              <p className="text-xs text-ink-3 pt-2 border-t border-line">
                Structured conversation prepares a safe summary for licensed specialist review.
              </p>
            </Card>
          </div>
        </section>

        {/* How it works (3 sequential steps) */}
        <section className="flex flex-col gap-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            How MindMate works
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="flex flex-col gap-2">
              <span className="font-mono text-xs text-sage">Step 1</span>
              <h3 className="text-lg font-semibold text-ink">Consent and check in</h3>
              <p className="text-sm text-ink-2">
                Review the privacy notice, then speak with PIA at your own pace. Skip any question
                whenever you need to.
              </p>
            </Card>
            <Card className="flex flex-col gap-2">
              <span className="font-mono text-xs text-sage">Step 2</span>
              <h3 className="text-lg font-semibold text-ink">Structured review summary</h3>
              <p className="text-sm text-ink-2">
                You see a calm, safe summary. Detailed clinical screening notes are kept strictly
                for your chosen specialist.
              </p>
            </Card>
            <Card className="flex flex-col gap-2">
              <span className="font-mono text-xs text-sage">Step 3</span>
              <h3 className="text-lg font-semibold text-ink">Connect with verified care</h3>
              <p className="text-sm text-ink-2">
                Book an online or in-person appointment with an admin-approved specialist across
                Pakistan.
              </p>
            </Card>
          </div>
        </section>

        {/* Verified specialists preview (only shown when real API returns data) */}
        {specialists.length > 0 ? (
          <section className="flex flex-col gap-5">
            <div className="flex items-end justify-between gap-4 flex-wrap">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Verified specialists
              </h2>
              <Link
                to="/specialists"
                className="inline-flex items-center gap-1 text-sm font-medium text-sage no-underline hover:underline"
              >
                View all specialists
                <ArrowRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {specialists.map((spec) => (
                <SpecialistCard
                  key={spec.id}
                  specialist={spec}
                  onViewDetails={() => navigate("/specialists")}
                  onBook={() => navigate(`/patient/book/${spec.id}`, { state: { specialist: spec } })}
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* Community forum preview */}
        {questions.length > 0 ? (
          <section className="flex flex-col gap-5">
            <div className="flex items-end justify-between gap-4 flex-wrap">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Community Q&amp;A
              </h2>
              <Link
                to="/forum"
                className="inline-flex items-center gap-1 text-sm font-medium text-sage no-underline hover:underline"
              >
                Browse forum
                <ArrowRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {questions.map((q) => (
                <ForumQuestionCard key={q.id} question={q} />
              ))}
            </div>
          </section>
        ) : null}

        {/* Quiet closing CTA */}
        <section>
          <Card tone="sage" padding="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex flex-col gap-1.5">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Ready to take a quiet first step?
              </h2>
              <p className="text-sm text-ink-2">
                Create a free account to begin screening, ask anonymously, or book a verified specialist.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button variant="primary" onClick={() => navigate("/register")}>
                {t("getStarted")}
              </Button>
              <Button variant="secondary" onClick={() => navigate("/forum")}>
                {t("forum")}
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </PublicShell>
  );
}

