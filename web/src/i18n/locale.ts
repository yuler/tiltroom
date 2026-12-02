export const SUPPORTED_LOCALES = ["en", "zh", "ja"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export type PageKind = "home" | "privacy" | "terms" | "support";

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "tiltroom:web:locale:v1";

export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  zh: "zh-CN",
  ja: "ja",
};

export const LOCALE_NATIVE_NAMES: Record<Locale, string> = {
  en: "English",
  zh: "中文",
  ja: "日本語",
};

export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
  en: "EN",
  zh: "中文",
  ja: "日本語",
};

const PAGE_SEGMENTS: Record<Exclude<PageKind, "home">, string> = {
  privacy: "privacy",
  terms: "terms",
  support: "support",
};

export function normalizeLocaleToken(
  raw: string | null | undefined,
): Locale | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/_/g, "-");
  if (!cleaned) return null;
  const primary = cleaned.split("-")[0];
  if (primary === "en") return "en";
  if (primary === "zh") return "zh";
  if (primary === "ja" || primary === "jp") return "ja";
  return null;
}

export function parseLocalePath(pathname: string): {
  locale: Locale | null;
  rawPrefix: string | null;
  page: PageKind;
} {
  const segments = pathname
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);

  let locale: Locale | null = null;
  let rawPrefix: string | null = null;
  let rest = segments;

  if (segments.length > 0) {
    const first = segments[0].toLowerCase();
    if (first === "en" || first === "zh" || first === "ja" || first === "jp") {
      rawPrefix = first;
      locale = first === "jp" ? "ja" : first;
      rest = segments.slice(1);
    }
  }

  const sub = rest[0]?.toLowerCase();
  let page: PageKind = "home";
  if (sub === "privacy" || sub === "terms" || sub === "support") {
    page = sub;
  }

  return { locale, rawPrefix, page };
}

function pagePath(page: PageKind): string {
  return page === "home" ? "/" : `/${PAGE_SEGMENTS[page]}/`;
}

/** Canonical public path: English is unprefixed; zh/ja keep a locale prefix. */
export function buildLocalePath(
  locale: Locale,
  page: PageKind,
  hash = "",
  search = "",
): string {
  const base =
    locale === DEFAULT_LOCALE ? pagePath(page) : `/${locale}${pagePath(page)}`;
  const safeSearch = search && !search.startsWith("?") ? `?${search}` : search;
  const safeHash = hash && !hash.startsWith("#") ? `#${hash}` : hash;
  return `${base}${safeSearch}${safeHash}`;
}

/** Preference only — never sniff browser languages. Missing/unknown → English. */
export function resolveRootLocale(
  storedLocale: string | null | undefined,
): Locale {
  return normalizeLocaleToken(storedLocale) ?? DEFAULT_LOCALE;
}

export function resolveInitialRoute(
  pathname: string,
  storedLocale: string | null | undefined,
  hash = "",
  search = "",
): {
  locale: Locale;
  page: PageKind;
  redirectTo: string | null;
  persistLocale: Locale | null;
} {
  const parsed = parseLocalePath(pathname);

  if (parsed.rawPrefix === "jp") {
    return {
      locale: "ja",
      page: parsed.page,
      redirectTo: buildLocalePath("ja", parsed.page, hash, search),
      persistLocale: null,
    };
  }

  // /en/* is an explicit-English alias of the unprefixed canonical URL.
  if (parsed.rawPrefix === "en") {
    return {
      locale: "en",
      page: parsed.page,
      redirectTo: buildLocalePath("en", parsed.page, hash, search),
      persistLocale: "en",
    };
  }

  if (parsed.locale) {
    return {
      locale: parsed.locale,
      page: parsed.page,
      redirectTo: null,
      persistLocale: null,
    };
  }

  const resolved = resolveRootLocale(storedLocale);
  if (resolved === DEFAULT_LOCALE) {
    return {
      locale: "en",
      page: parsed.page,
      redirectTo: null,
      persistLocale: null,
    };
  }

  return {
    locale: resolved,
    page: parsed.page,
    redirectTo: buildLocalePath(resolved, parsed.page, hash, search),
    persistLocale: null,
  };
}
