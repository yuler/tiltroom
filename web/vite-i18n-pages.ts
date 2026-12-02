import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import {
  DEFAULT_LOCALE,
  HTML_LANG,
  LOCALE_STORAGE_KEY,
  type Locale,
  type PageKind,
  SUPPORTED_LOCALES,
  buildLocalePath,
  parseLocalePath,
} from "./src/i18n/locale";
import { PAGE_META } from "./src/i18n/meta";

const SITE_ORIGIN = "https://tiltroom.yuler.dev";
const ALL_PAGES: readonly PageKind[] = ["home", "privacy", "terms", "support"];

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function subpageSuffix(page: PageKind): string {
  return page === "home" ? "/" : `/${page}/`;
}

function absoluteUrl(locale: Locale, page: PageKind): string {
  return `${SITE_ORIGIN}${buildLocalePath(locale, page)}`;
}

function buildHreflangLinks(page: PageKind): string {
  const lines = SUPPORTED_LOCALES.map(
    (loc) =>
      `    <link rel="alternate" hreflang="${HTML_LANG[loc]}" href="${absoluteUrl(loc, page)}" />`,
  );
  lines.push(
    `    <link rel="alternate" hreflang="x-default" href="${absoluteUrl(DEFAULT_LOCALE, page)}" />`,
  );
  return lines.join("\n");
}

/** On unprefixed English pages: jump to zh/ja only when the user explicitly chose them. */
function buildPreferenceRedirectScript(page: PageKind): string {
  const suffix = JSON.stringify(subpageSuffix(page));
  const storageKey = JSON.stringify(LOCALE_STORAGE_KEY);
  return `    <script>(function(){try{var k=${storageKey};var n=function(v){if(!v)return null;var p=String(v).trim().toLowerCase().replace(/_/g,"-").split("-")[0];if(p==="en")return"en";if(p==="zh")return"zh";if(p==="ja"||p==="jp")return"ja";return null;};var l=n(localStorage.getItem(k));if(l==="zh"||l==="ja"){window.location.replace("/"+l+${suffix}+window.location.search+window.location.hash);}}catch(e){}})();</script>`;
}

function renderAppHtml(options: {
  locale: Locale;
  page: PageKind;
  injectPreferenceRedirect: boolean;
  headAssets: string;
  bodyScript: string;
}): string {
  const { locale, page, injectPreferenceRedirect, headAssets, bodyScript } =
    options;
  const meta = PAGE_META[locale][page];
  const canonical = absoluteUrl(locale, page);
  const redirectLine = injectPreferenceRedirect
    ? `\n${buildPreferenceRedirectScript(page)}`
    : "";
  const headAssetsBlock = headAssets ? `\n${headAssets}` : "";
  const bodyScriptBlock = bodyScript ? `\n${bodyScript}` : "";

  return `<!doctype html>
<html lang="${HTML_LANG[locale]}" data-page="${page}" data-locale="${locale}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtmlAttr(meta.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="canonical" href="${canonical}" />
${buildHreflangLinks(page)}${redirectLine}${headAssetsBlock}
  </head>
  <body>
    <div id="root"></div>${bodyScriptBlock}
  </body>
</html>
`;
}

function renderAliasRedirectHtml(options: {
  lang: string;
  title: string;
  description: string;
  targetPath: string;
  canonicalUrl: string;
  persistLocale?: Locale;
}): string {
  const { lang, title, description, targetPath, canonicalUrl, persistLocale } =
    options;
  const persistLine = persistLocale
    ? `try{localStorage.setItem(${JSON.stringify(LOCALE_STORAGE_KEY)},${JSON.stringify(persistLocale)});}catch(e){}`
    : "";
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtmlAttr(title)}</title>
    <meta name="description" content="${escapeHtmlAttr(description)}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta http-equiv="refresh" content="0; url=${targetPath}" />
    <script>${persistLine}window.location.replace(${JSON.stringify(targetPath)}+window.location.search+window.location.hash);</script>
  </head>
  <body>
    <p>Redirecting to <a href="${targetPath}">${targetPath}</a>...</p>
  </body>
</html>
`;
}

function renderEnAliasHtml(page: PageKind): string {
  const meta = PAGE_META.en[page];
  const target = buildLocalePath("en", page);
  return renderAliasRedirectHtml({
    lang: "en",
    title: meta.title,
    description: meta.description,
    targetPath: target,
    canonicalUrl: `${SITE_ORIGIN}${target}`,
    persistLocale: "en",
  });
}

function renderJpAliasHtml(page: PageKind): string {
  const meta = PAGE_META.ja[page];
  const target = buildLocalePath("ja", page);
  return renderAliasRedirectHtml({
    lang: "ja",
    title: meta.title,
    description: meta.description,
    targetPath: target,
    canonicalUrl: `${SITE_ORIGIN}${target}`,
  });
}

function extractBuiltAssetTags(indexHtml: string): {
  headAssets: string;
  bodyScript: string;
} {
  const headMatch = indexHtml.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  const headInner = headMatch ? headMatch[1] : "";
  const assetTagRegex =
    /<(?:script\b[^>]*type="module"[^>]*><\/script>|link\b[^>]*rel="(?:stylesheet|modulepreload)"[^>]*\/?>)/gi;
  const headTags = headInner.match(assetTagRegex) ?? [];

  const bodyMatch = indexHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyInner = bodyMatch ? bodyMatch[1] : "";
  const bodyTags = bodyInner.match(assetTagRegex) ?? [];

  return {
    headAssets: headTags.map((tag) => `    ${tag}`).join("\n"),
    bodyScript: bodyTags.map((tag) => `    ${tag}`).join("\n"),
  };
}

export function i18nStaticPagesPlugin(): Plugin {
  let outDir = "dist";
  let rootDir = process.cwd();

  return {
    name: "tiltroom-i18n-static-pages",
    configResolved(config) {
      rootDir = config.root;
      outDir = config.build.outDir;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? "/";
        const [pathname, query = ""] = rawUrl.split("?");

        // Let Vite handle assets, HMR, and file requests with extensions.
        if (
          pathname.startsWith("/@") ||
          pathname.startsWith("/src/") ||
          pathname.startsWith("/node_modules/") ||
          /\.[a-zA-Z0-9]+$/.test(pathname)
        ) {
          next();
          return;
        }

        const parsed = parseLocalePath(pathname);
        if (parsed.rawPrefix === "jp" || parsed.rawPrefix === "en") {
          const targetLocale = parsed.rawPrefix === "jp" ? "ja" : "en";
          const target = `${buildLocalePath(targetLocale, parsed.page)}${query ? `?${query}` : ""}`;
          res.statusCode = 302;
          res.setHeader("Location", target);
          res.end();
          return;
        }

        const locale = parsed.locale ?? DEFAULT_LOCALE;
        const html = renderAppHtml({
          locale,
          page: parsed.page,
          injectPreferenceRedirect: parsed.locale === null,
          headAssets: "",
          bodyScript: '    <script type="module" src="/src/main.tsx"></script>',
        });

        const transformed = await server.transformIndexHtml(rawUrl, html);
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(transformed);
      });
    },
    closeBundle() {
      const distRoot = resolve(rootDir, outDir);
      const indexPath = resolve(distRoot, "index.html");
      const builtHtml = readFileSync(indexPath, "utf8");
      const { headAssets, bodyScript } = extractBuiltAssetTags(builtHtml);

      const writePage = (relPath: string, content: string) => {
        const fullPath = resolve(distRoot, relPath);
        mkdirSync(dirname(fullPath), { recursive: true });
        writeFileSync(fullPath, content, "utf8");
      };

      // Unprefixed paths are the English canonical pages (+ preference redirect).
      writePage(
        "index.html",
        renderAppHtml({
          locale: DEFAULT_LOCALE,
          page: "home",
          injectPreferenceRedirect: true,
          headAssets,
          bodyScript,
        }),
      );

      for (const page of ALL_PAGES) {
        if (page === "home") continue;
        writePage(
          `${page}/index.html`,
          renderAppHtml({
            locale: DEFAULT_LOCALE,
            page,
            injectPreferenceRedirect: true,
            headAssets,
            bodyScript,
          }),
        );
      }

      // Prefixed locales: zh/ja are real pages; /en/* is an alias shell.
      for (const locale of SUPPORTED_LOCALES) {
        for (const page of ALL_PAGES) {
          const fileName =
            page === "home"
              ? `${locale}/index.html`
              : `${locale}/${page}/index.html`;
          if (locale === DEFAULT_LOCALE) {
            writePage(fileName, renderEnAliasHtml(page));
            continue;
          }
          writePage(
            fileName,
            renderAppHtml({
              locale,
              page,
              injectPreferenceRedirect: false,
              headAssets,
              bodyScript,
            }),
          );
        }
      }

      // Emit /jp/ alias redirect pages -> /ja/
      for (const page of ALL_PAGES) {
        const fileName =
          page === "home" ? "jp/index.html" : `jp/${page}/index.html`;
        writePage(fileName, renderJpAliasHtml(page));
      }
    },
  };
}
