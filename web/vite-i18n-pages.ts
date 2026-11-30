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

function buildHreflangLinks(page: PageKind): string {
  const suffix = subpageSuffix(page);
  const lines = SUPPORTED_LOCALES.map(
    (loc) =>
      `    <link rel="alternate" hreflang="${HTML_LANG[loc]}" href="${SITE_ORIGIN}/${loc}${suffix}" />`,
  );
  lines.push(
    `    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/${DEFAULT_LOCALE}${suffix}" />`,
  );
  return lines.join("\n");
}

function buildRootRedirectScript(page: PageKind): string {
  const suffix = JSON.stringify(subpageSuffix(page));
  const storageKey = JSON.stringify(LOCALE_STORAGE_KEY);
  return `    <script>(function(){try{var k=${storageKey};var n=function(v){if(!v)return null;var p=String(v).trim().toLowerCase().replace(/_/g,"-").split("-")[0];if(p==="en")return"en";if(p==="zh")return"zh";if(p==="ja"||p==="jp")return"ja";return null;};var l=n(localStorage.getItem(k));if(!l){var a=Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:(navigator.language?[navigator.language]:[]);for(var i=0;i<a.length;i++){l=n(a[i]);if(l)break;}}window.location.replace("/"+(l||"en")+${suffix}+window.location.search+window.location.hash);}catch(e){}})();</script>`;
}

function renderAppHtml(options: {
  locale: Locale;
  page: PageKind;
  isRootRedirect: boolean;
  headAssets: string;
  bodyScript: string;
}): string {
  const { locale, page, isRootRedirect, headAssets, bodyScript } = options;
  const meta = PAGE_META[locale][page];
  const suffix = subpageSuffix(page);
  const canonical = `${SITE_ORIGIN}/${locale}${suffix}`;
  const localeAttr = isRootRedirect ? "" : ` data-locale="${locale}"`;
  const redirectLine = isRootRedirect
    ? `\n${buildRootRedirectScript(page)}`
    : "";
  const headAssetsBlock = headAssets ? `\n${headAssets}` : "";
  const bodyScriptBlock = bodyScript ? `\n${bodyScript}` : "";

  return `<!doctype html>
<html lang="${HTML_LANG[locale]}" data-page="${page}"${localeAttr}>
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

function renderJpAliasHtml(page: PageKind): string {
  const meta = PAGE_META.ja[page];
  const target = `/ja${subpageSuffix(page)}`;
  const canonical = `${SITE_ORIGIN}${target}`;
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtmlAttr(meta.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />
    <link rel="canonical" href="${canonical}" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <script>window.location.replace(${JSON.stringify(target)}+window.location.search+window.location.hash);</script>
  </head>
  <body>
    <p>Redirecting to <a href="${target}">${target}</a>...</p>
  </body>
</html>
`;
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
        if (parsed.rawPrefix === "jp") {
          const target = `/ja${subpageSuffix(parsed.page)}${query ? `?${query}` : ""}`;
          res.statusCode = 302;
          res.setHeader("Location", target);
          res.end();
          return;
        }

        const html = renderAppHtml({
          locale: parsed.locale ?? DEFAULT_LOCALE,
          page: parsed.page,
          isRootRedirect: parsed.locale === null,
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

      // Rewrite root index.html with English SEO + zero-flash redirect script.
      writePage(
        "index.html",
        renderAppHtml({
          locale: DEFAULT_LOCALE,
          page: "home",
          isRootRedirect: true,
          headAssets,
          bodyScript,
        }),
      );

      // Emit unprefixed subpages (/privacy/, /terms/, /support/)
      for (const page of ALL_PAGES) {
        if (page === "home") continue;
        writePage(
          `${page}/index.html`,
          renderAppHtml({
            locale: DEFAULT_LOCALE,
            page,
            isRootRedirect: true,
            headAssets,
            bodyScript,
          }),
        );
      }

      // Emit localized pages for /en/, /zh/, /ja/
      for (const locale of SUPPORTED_LOCALES) {
        for (const page of ALL_PAGES) {
          const fileName =
            page === "home"
              ? `${locale}/index.html`
              : `${locale}/${page}/index.html`;
          writePage(
            fileName,
            renderAppHtml({
              locale,
              page,
              isRootRedirect: false,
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
