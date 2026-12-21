import { useState } from "react";
import { Link } from "react-router-dom";
import { adminsApi } from "../../api/endpoints";
import { PublicShell } from "../../components/layout/AppShells";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { OtpInput } from "../../components/ui/OtpInput";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function SetupSuperAdminPage() {
  useSafeTitle("setup");
  const [regKey, setRegKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await adminsApi.setupSuperAdmin(regKey.trim());
      setDone(true);
      setRegKey("");
    } catch (err) {
      setError(toSafeErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-md flex flex-col gap-5">
        <h1 className="font-display text-3xl font-semibold text-ink">Initial SuperAdmin setup</h1>
        <Card padding="lg" className="flex flex-col gap-4">
          <p className="text-sm text-ink-2">
            One-time server bootstrap. Reads configured SuperAdmin details from the backend
            environment and returns 403 once setup is already complete.
          </p>

          {error ? (
            <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
              {error}
            </p>
          ) : null}

          {done ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-sage font-medium">
                SuperAdmin bootstrap completed successfully.
              </p>
              <Link to="/login" className="no-underline">
                <Button variant="primary" className="w-full">
                  Go to sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <OtpInput
                label="Admin registration key"
                required
                value={regKey}
                onChange={(e) => setRegKey(e.target.value)}
                placeholder="X-Admin-Registration-Key"
              />
              <Button type="submit" variant="primary" isLoading={busy}>
                Run one-time setup
              </Button>
            </form>
          )}
        </Card>
      </div>
    </PublicShell>
  );
}

