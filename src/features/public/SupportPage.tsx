import { Link } from "react-router-dom";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { PublicShell } from "../../components/layout/AppShells";
import { CrisisHelplinePanel } from "../../components/domain/CrisisPanel";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useSafeTitle } from "../../lib/privacy";

export function SupportPage() {
  useSafeTitle("support");
  return (
    <PublicShell>
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage no-underline hover:underline self-start"
        >
          <ArrowLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
          Back to MindMate
        </Link>

        <Card tone="crisis" padding="lg" className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-crisis">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold">Immediate support</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">
            You do not have to carry this alone
          </h1>
          <p className="text-[15px] text-ink-2 leading-relaxed">
            MindMate is a screening assistant and cannot provide emergency medical care. If you feel
            unsafe or are thinking about hurting yourself, please contact emergency services or one
            of the support lines below right away.
          </p>
          <CrisisHelplinePanel />
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">While waiting for a reply</h2>
          <ul className="list-disc ps-5 text-sm text-ink-2 flex flex-col gap-1.5">
            <li>Reach out to a trusted family member, friend, or teacher.</li>
            <li>Move to a safer place where you are not alone if possible.</li>
            <li>Go directly to the nearest hospital emergency department.</li>
          </ul>
          <div className="pt-2">
            <Link to="/specialists" className="no-underline">
              <Button variant="secondary" size="sm">
                Browse verified specialists for follow-up care
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}

