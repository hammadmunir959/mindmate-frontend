import { Info } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

export function ScreeningDisclaimer({ text }: { text?: string }) {
  const { t } = useI18n();
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-[12px] border border-line bg-surface-sunk/70 px-3.5 py-2.5 text-sm text-ink-2"
    >
      <Info className="h-4 w-4 text-sage shrink-0 mt-0.5" aria-hidden="true" />
      <span>{text ?? t("disclaimerShort")}</span>
    </div>
  );
}

