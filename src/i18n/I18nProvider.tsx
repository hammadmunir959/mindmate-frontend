import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { STRINGS, type AppLocale, type StringKey } from "./strings";

type Direction = "ltr" | "rtl";

interface I18nContextValue {
  locale: AppLocale;
  dir: Direction;
  setLocale: (locale: AppLocale) => void;
  setDir: (dir: Direction) => void;
  t: (key: StringKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const PREF_KEY = "mindmate_ui_pref";

function readStoredPrefs(): { locale: AppLocale; dir: Direction } {
  try {
    const raw = window.localStorage.getItem(PREF_KEY);
    if (!raw) return { locale: "en", dir: "ltr" };
    const parsed = JSON.parse(raw) as { locale?: string; dir?: string };
    return {
      locale: parsed.locale === "roman-ur" ? "roman-ur" : "en",
      dir: parsed.dir === "rtl" ? "rtl" : "ltr",
    };
  } catch {
    return { locale: "en", dir: "ltr" };
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(() => readStoredPrefs().locale);
  const [dir, setDirState] = useState<Direction>(() => readStoredPrefs().dir);

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = locale === "roman-ur" ? "ur-Latn" : "en";
    try {
      window.localStorage.setItem(PREF_KEY, JSON.stringify({ locale, dir }));
    } catch {
      // Ignore storage failures
    }
  }, [locale, dir]);

  const value: I18nContextValue = {
    locale,
    dir,
    setLocale: setLocaleState,
    setDir: setDirState,
    t: (key) => STRINGS[locale][key],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}

