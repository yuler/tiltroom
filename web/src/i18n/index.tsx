import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import {
  buildLocalePath,
  HTML_LANG,
  LOCALE_STORAGE_KEY,
  type Locale,
  normalizeLocaleToken,
  type PageKind,
  resolveInitialRoute,
} from "./locale";
import { enMessages } from "./messages/en";
import { jaMessages } from "./messages/ja";
import type { SiteMessages } from "./messages/types";
import { zhMessages } from "./messages/zh";
import { PAGE_META } from "./meta";

function loadStoredLocale(): Locale | null {
  try {
    return normalizeLocaleToken(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveStoredLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function getBrowserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
    return navigator.languages;
  }
  return navigator.language ? [navigator.language] : [];
}

const MESSAGES_BY_LOCALE: Record<Locale, SiteMessages> = {
  en: enMessages,
  zh: zhMessages,
  ja: jaMessages,
};

interface I18nContextValue {
  locale: Locale;
  page: PageKind;
  t: SiteMessages;
  setLocale: (next: Locale) => void;
  pagePath: (targetPage: PageKind, hash?: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const route = useMemo(() => {
    const pathname =
      typeof window !== "undefined" ? window.location.pathname : "/en/";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const search = typeof window !== "undefined" ? window.location.search : "";
    return resolveInitialRoute(
      pathname,
      typeof window !== "undefined" ? loadStoredLocale() : null,
      getBrowserLanguages(),
      hash,
      search,
    );
  }, []);

  useEffect(() => {
    if (route.redirectTo && typeof window !== "undefined") {
      window.location.replace(route.redirectTo);
      return;
    }
    const meta = PAGE_META[route.locale][route.page];
    document.documentElement.lang = HTML_LANG[route.locale];
    document.title = meta.title;
  }, [route]);

  const setLocale = useCallback(
    (next: Locale) => {
      saveStoredLocale(next);
      if (typeof window === "undefined") return;
      const target = buildLocalePath(
        next,
        route.page,
        window.location.hash,
        window.location.search,
      );
      if (target !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.location.assign(target);
      }
    },
    [route.page],
  );

  const pagePath = useCallback(
    (targetPage: PageKind, hash = "") =>
      buildLocalePath(route.locale, targetPage, hash),
    [route.locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale: route.locale,
      page: route.page,
      t: MESSAGES_BY_LOCALE[route.locale],
      setLocale,
      pagePath,
    }),
    [route.locale, route.page, setLocale, pagePath],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}

export {
  buildLocalePath,
  HTML_LANG,
  LOCALE_NATIVE_NAMES,
  LOCALE_SHORT_LABELS,
  SUPPORTED_LOCALES,
  type Locale,
  type PageKind,
} from "./locale";
export { PAGE_META } from "./meta";
