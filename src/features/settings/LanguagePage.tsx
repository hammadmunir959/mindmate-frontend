import { PublicShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { useI18n } from "../../i18n/I18nProvider";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";

export function LanguagePage() {
  useSafeTitle("language");
  const { locale, dir, setLocale, setDir, t } = useI18n();

  return (
    <PublicShell>
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-3xl font-semibold text-ink">{t("language")} &amp; layout</h1>
          <Badge tone="slate">Live preview · P-09</Badge>
        </div>

        <p className="text-sm text-ink-2">
          Switch between English and Roman Urdu interface labels, and test right-to-left (RTL)
          mirroring built with logical CSS properties. Backend screening language selection is
          planned under Story 25 (V3).
        </p>

        <Card padding="lg" className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-ink">Interface language</span>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ["en", "English", "Standard interface copy"],
                  ["roman-ur", "Roman Urdu", "Urdu in Latin script"],
                ] as const
              ).map(([code, name, desc]) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={locale === code}
                  onClick={() => setLocale(code)}
                  className={cn(
                    "min-h-16 rounded-[12px] border p-4 text-start cursor-pointer transition-colors",
                    locale === code
                      ? "bg-sage-soft border-sage text-ink"
                      : "bg-surface border-line-strong text-ink-2 hover:text-ink",
                  )}
                >
                  <span className="block text-sm font-semibold text-ink">{name}</span>
                  <span className="block text-xs text-ink-3 mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-line">
            <span className="text-sm font-semibold text-ink">Layout direction (RTL readiness)</span>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ["ltr", "Left-to-right (LTR)"],
                  ["rtl", "Right-to-left (RTL test)"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={dir === value}
                  onClick={() => setDir(value)}
                  className={cn(
                    "min-h-12 rounded-[12px] border px-4 text-sm font-medium cursor-pointer transition-colors",
                    dir === value
                      ? "bg-sage-soft border-sage text-sage"
                      : "bg-surface border-line-strong text-ink-2 hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}

