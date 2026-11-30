import { describe, expect, it } from "vitest";
import { ALL_LEVELS, LEVEL_CHAPTERS } from "@/game/levels";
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

  it("builds canonical localized paths with optional search and hash", () => {
    expect(buildLocalePath("en", "home")).toBe("/en/");
    expect(buildLocalePath("zh", "home", "#demo")).toBe("/zh/#demo");
    expect(buildLocalePath("ja", "privacy", "", "?ref=x")).toBe(
      "/ja/privacy/?ref=x",
    );
  });
});

describe("resolveRootLocale", () => {
  it("prefers stored locale over browser languages", () => {
    expect(resolveRootLocale("ja", ["zh-CN", "en-US"])).toBe("ja");
  });

  it("falls back to first matching browser language when no stored locale exists", () => {
    expect(resolveRootLocale(null, ["fr-FR", "zh-Hans-CN", "en"])).toBe("zh");
    expect(resolveRootLocale(null, ["ja-JP"])).toBe("ja");
  });

  it("falls back to English when neither stored nor browser languages match", () => {
    expect(resolveRootLocale(null, ["es-ES", "de-DE"])).toBe("en");
    expect(resolveRootLocale(null, [])).toBe("en");
  });
});

describe("resolveInitialRoute", () => {
  it("keeps explicit locale URLs without overriding from stored locale", () => {
    expect(resolveInitialRoute("/ja/", "zh", ["zh-CN"])).toEqual({
      locale: "ja",
      page: "home",
      redirectTo: null,
    });
    expect(resolveInitialRoute("/en/support/", "ja", ["ja-JP"])).toEqual({
      locale: "en",
      page: "support",
      redirectTo: null,
    });
  });

  it("redirects /jp/ aliases to /ja/ while preserving search and hash", () => {
    expect(
      resolveInitialRoute("/jp/terms/", "zh", ["zh-CN"], "#top", "?utm=1"),
    ).toEqual({
      locale: "ja",
      page: "terms",
      redirectTo: "/ja/terms/?utm=1#top",
    });
  });

  it("redirects unprefixed routes using stored > browser > en priority", () => {
    expect(resolveInitialRoute("/", "zh", ["en-US"], "#demo")).toEqual({
      locale: "zh",
      page: "home",
      redirectTo: "/zh/#demo",
    });
    expect(resolveInitialRoute("/privacy/", null, ["ja-JP"])).toEqual({
      locale: "ja",
      page: "privacy",
      redirectTo: "/ja/privacy/",
    });
    expect(resolveInitialRoute("/support/", null, ["ko-KR"])).toEqual({
      locale: "en",
      page: "support",
      redirectTo: "/en/support/",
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
    for (const level of ALL_LEVELS) {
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
