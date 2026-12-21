import { CheckCircle2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import type { SpecialistDetailResponse } from "../../api/types";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

export function ApprovalGateBanner({ specialist }: { specialist: SpecialistDetailResponse }) {
  const checks = [
    { label: "Email verified", done: Boolean(specialist.is_verified), detail: specialist.is_verified ? "Verified" : "Verify via OTP" },
    {
      label: "Admin approval",
      done: specialist.approval_status === "approved",
      detail: specialist.approval_status,
    },
    {
      label: "Account active",
      done: specialist.account_status === "active",
      detail: specialist.account_status,
    },
  ];
  const allReady = checks.every((c) => c.done);

  if (allReady) {
    return (
      <Card tone="sage" className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-sage shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium text-ink">
            Your profile is verified, approved, and visible in the public specialist directory.
          </p>
        </div>
        <Badge tone="sage">Publicly available</Badge>
      </Card>
    );
  }

  return (
    <Card tone="amber" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-ink">Profile setup &amp; approval checklist</h2>
        <p className="text-sm text-ink-2">
          You can complete your credentials now. Directory listing, appointment approvals, and forum
          replies unlock once all three checks pass.
        </p>
      </div>
      <div className="flex flex-col divide-y divide-amber-line/60">
        {checks.map((c) => (
          <div key={c.label} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="flex items-center gap-2 text-ink">
              {c.done ? (
                <CheckCircle2 className="h-4 w-4 text-sage shrink-0" aria-hidden="true" />
              ) : (
                <Clock className="h-4 w-4 text-amber shrink-0" aria-hidden="true" />
              )}
              {c.label}
            </span>
            <Badge tone={c.done ? "sage" : "amber"}>{c.detail}</Badge>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 pt-1 text-sm">
        {!specialist.is_verified ? (
          <Link to="/verify-otp" className="font-medium text-sage hover:underline">
            Verify email OTP
          </Link>
        ) : null}
        <Link to="/specialist/profile" className="font-medium text-sage hover:underline">
          Update credentials &amp; documents
        </Link>
      </div>
    </Card>
  );
}

