import { describe, expect, it } from "vitest";
import { FREE_LEVELS, LEVEL_CHAPTERS } from "@/game/levels";
import {
  buildLocalePath,
  normalizeLocaleToken,
  parseLocalePath,
  resolveInitialRoute,
  resolveRootLocale,
  SUPPORTED_LOCALES,
} from "./locale";
import { PAGE_META } from "./meta";

describe("normalizeLocaleToken", () => {
  it("normalizes supported locales and regional tags", () => {
    expect(normalizeLocaleToken("en")).toBe("en");
    expect(normalizeLocaleToken("en-US")).toBe("en");
    expect(normalizeLocaleToken("zh")).toBe("zh");
    expect(normalizeLocaleToken("zh-CN")).toBe("zh");
    expect(normalizeLocaleToken("zh-TW")).toBe("zh");
    expect(normalizeLocaleToken("zh_HK")).toBe("zh");
    expect(normalizeLocaleToken("ja")).toBe("ja");
    expect(normalizeLocaleToken("ja-JP")).toBe("ja");
    expect(normalizeLocaleToken("jp")).toBe("ja");
    expect(normalizeLocaleToken("JP")).toBe("ja");
  });

  it("returns null for unsupported or empty values", () => {
    expect(normalizeLocaleToken("fr-FR")).toBeNull();
    expect(normalizeLocaleToken("de")).toBeNull();
    expect(normalizeLocaleToken("")).toBeNull();
    expect(normalizeLocaleToken(null)).toBeNull();
    expect(normalizeLocaleToken(undefined)).toBeNull();
  });
});

describe("parseLocalePath and buildLocalePath", () => {
  it("parses unprefixed, prefixed, and jp alias paths", () => {
    expect(parseLocalePath("/")).toEqual({
      locale: null,
      rawPrefix: null,
      page: "home",
    });
    expect(parseLocalePath("/privacy/")).toEqual({
      locale: null,
      rawPrefix: null,
      page: "privacy",
    });
    expect(parseLocalePath("/en/")).toEqual({
      locale: "en",
      rawPrefix: "en",
      page: "home",
    });
    expect(parseLocalePath("/zh/terms/")).toEqual({
      locale: "zh",
      rawPrefix: "zh",
      page: "terms",
    });
    expect(parseLocalePath("/ja/support")).toEqual({
      locale: "ja",
      rawPrefix: "ja",
      page: "support",
    });
    expect(parseLocalePath("/jp/privacy/")).toEqual({
      locale: "ja",
      rawPrefix: "jp",
      page: "privacy",
    });
  });

  it("builds unprefixed English paths and prefixed zh/ja paths", () => {
    expect(buildLocalePath("en", "home")).toBe("/");
    expect(buildLocalePath("en", "privacy")).toBe("/privacy/");
    expect(buildLocalePath("zh", "home", "#demo")).toBe("/zh/#demo");
    expect(buildLocalePath("ja", "privacy", "", "?ref=x")).toBe(
      "/ja/privacy/?ref=x",
    );
  });
});

describe("resolveRootLocale", () => {
  it("uses stored locale when present", () => {
    expect(resolveRootLocale("ja")).toBe("ja");
    expect(resolveRootLocale("zh-CN")).toBe("zh");
    expect(resolveRootLocale("en")).toBe("en");
  });

  it("falls back to English when storage is missing or unsupported", () => {
    expect(resolveRootLocale(null)).toBe("en");
    expect(resolveRootLocale(undefined)).toBe("en");
    expect(resolveRootLocale("es-ES")).toBe("en");
  });
});

describe("resolveInitialRoute", () => {
  it("keeps explicit zh/ja URLs without overriding from stored locale", () => {
    expect(resolveInitialRoute("/ja/", "zh")).toEqual({
      locale: "ja",
      page: "home",
      redirectTo: null,
      persistLocale: null,
    });
    expect(resolveInitialRoute("/zh/support/", "en")).toEqual({
      locale: "zh",
      page: "support",
      redirectTo: null,
      persistLocale: null,
    });
  });

  it("strips /en/ aliases to unprefixed English and persists en", () => {
    expect(
      resolveInitialRoute("/en/support/", "ja", "#top", "?utm=1"),
    ).toEqual({
      locale: "en",
      page: "support",
      redirectTo: "/support/?utm=1#top",
      persistLocale: "en",
    });
    expect(resolveInitialRoute("/en/", "zh")).toEqual({
      locale: "en",
      page: "home",
      redirectTo: "/",
      persistLocale: "en",
    });
  });

  it("redirects /jp/ aliases to /ja/ while preserving search and hash", () => {
    expect(
      resolveInitialRoute("/jp/terms/", "zh", "#top", "?utm=1"),
    ).toEqual({
      locale: "ja",
      page: "terms",
      redirectTo: "/ja/terms/?utm=1#top",
      persistLocale: null,
    });
  });

  it("on unprefixed routes, redirects only for stored zh/ja", () => {
    expect(resolveInitialRoute("/", "zh", "#demo")).toEqual({
      locale: "zh",
      page: "home",
      redirectTo: "/zh/#demo",
      persistLocale: null,
    });
    expect(resolveInitialRoute("/privacy/", "ja")).toEqual({
      locale: "ja",
      page: "privacy",
      redirectTo: "/ja/privacy/",
      persistLocale: null,
    });
    expect(resolveInitialRoute("/support/", "en")).toEqual({
      locale: "en",
      page: "support",
      redirectTo: null,
      persistLocale: null,
    });
    expect(resolveInitialRoute("/", null)).toEqual({
      locale: "en",
      page: "home",
      redirectTo: null,
      persistLocale: null,
    });
  });
});

describe("localization data completeness", () => {
  it("provides en/zh/ja titles for all chapters and names for all levels", () => {
    for (const chapter of LEVEL_CHAPTERS) {
      for (const locale of SUPPORTED_LOCALES) {
        expect(chapter.titles[locale].trim().length).toBeGreaterThan(0);
      }
    }
    for (const level of FREE_LEVELS) {
      for (const locale of SUPPORTED_LOCALES) {
        expect(level.names[locale].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("provides title and description metadata for every locale and page", () => {
    const pages = ["home", "privacy", "terms", "support"] as const;
    for (const locale of SUPPORTED_LOCALES) {
      for (const page of pages) {
        expect(PAGE_META[locale][page].title.trim().length).toBeGreaterThan(0);
        expect(
          PAGE_META[locale][page].description.trim().length,
        ).toBeGreaterThan(0);
      }
    }
  });
});
