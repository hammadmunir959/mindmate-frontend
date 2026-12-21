import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { PhoneCall } from "lucide-react";
import { useSafeTitle } from "../../lib/privacy";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export function ForbiddenPage({ reason }: { reason?: string }) {
  useSafeTitle("status");
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Card className="max-w-md w-full flex flex-col gap-4">
        <h1 className="font-display text-2xl font-semibold text-ink">Access restricted</h1>
        <p className="text-sm text-ink-2">
          {reason ?? "You do not have permission to view this page with your current account."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="no-underline">
            <Button variant="primary" size="sm">
              Return home
            </Button>
          </Link>
          <Link to="/support" className="no-underline">
            <Button variant="crisis-outline" size="sm">
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Crisis help
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export function NotFoundPage() {
  useSafeTitle("status");
  return (
    <div className="min-h-screen bg-ground flex items-center justify-center p-4">
      <Card className="max-w-md w-full flex flex-col gap-4">
        <h1 className="font-display text-2xl font-semibold text-ink">Page not found</h1>
        <p className="text-sm text-ink-2">
          The page you opened may have moved or does not exist.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="no-underline">
            <Button variant="primary" size="sm">
              Return home
            </Button>
          </Link>
          <Link to="/support" className="no-underline">
            <Button variant="crisis-outline" size="sm">
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Crisis help
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ground flex items-center justify-center p-4">
          <Card tone="crisis" className="max-w-md w-full flex flex-col gap-4">
            <h1 className="font-display text-2xl font-semibold text-ink">Something paused</h1>
            <p className="text-sm text-ink-2">
              An unexpected display issue occurred. Refresh the page, or reach crisis support if you
              need urgent help.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" onClick={() => window.location.reload()}>
                Reload page
              </Button>
              <a href="/support" className="no-underline">
                <Button variant="crisis-outline" size="sm">
                  Crisis help
                </Button>
              </a>
            </div>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

