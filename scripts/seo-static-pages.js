import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { cwd } from "node:process";
import { SITE_URL, schemaForRoute, siteMetadata } from "../src/seo/siteMetadata.js";
import { publicSiteEntries } from "../src/seo/publishing.js";
import { staticFallbackForRoute, fallbackStyles } from "./seo-static-fallback.js";

const escapeAttribute = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

async function replaceHead(html, path, meta, published) {
  const canonical = `${SITE_URL}${path === "/" ? "/" : path}`;
  const schemas = schemaForRoute(path, meta);
  const fallback = await staticFallbackForRoute(path, meta, published);
  const heroPreload = path === "/" ? '<link rel="preload" as="image" href="/home-hero.webp" imagesrcset="/home-hero-mobile.webp 800w, /home-hero.webp 1448w" imagesizes="(max-width: 850px) 100vw, 64vw" fetchpriority="high" />' : "";
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(meta.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeAttribute(meta.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeAttribute(meta.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeAttribute(meta.description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escapeAttribute(meta.title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${escapeAttribute(meta.description)}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(schemas)}</script>`)
    .replace(/<meta\s+name="keywords"[\s\S]*?\/>/, "")
    .replace("</head>", '<meta name="mls-prerendered-page" content="1" />' + heroPreload + fallbackStyles + "</head>")
    .replace('<div id="root"></div>', '<div id="root">' + fallback + "</div>");
}

export default function seoStaticPages() {
  return {
    name: "mls-seo-static-pages",
    apply: "build",
    async closeBundle() {
      const dist = join(cwd(), "dist");
      const template = await readFile(join(dist, "index.html"), "utf8");
      const published = publicSiteEntries(siteMetadata);
      // Private routes get their own public-safe HTML shell (no user data).
      // Keep the branded screen visible while the auth/router chunk downloads.
      const portalEntry = template
        .replace(/<title>[\s\S]*?<\/title>/, "<title>MLS Portal</title>")
        .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow, noarchive" />')
        .replace(/<link rel="canonical"[^>]*>/, "")
        .replace(/<meta\s+(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g, "")
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
        .replace(/<script>\s*\(function \(\) \{[\s\S]*?<\/script>/, "")
        .replace('<div id="root"></div>', '<div id="root"><main class="mls-entry-frame" data-mls-entry="true"><section class="mls-entry-card"><img src="/logo.png" alt="Miqueas Language Solutions" width="160" height="116"><h1>MLS Portal</h1><div class="mls-quiet-skeleton" role="status" aria-label="Preparing your secure workspace" aria-busy="true"><div class="mls-quiet-skeleton-lines" aria-hidden="true"><span></span><span></span><span></span></div></div><noscript><p>Enable JavaScript to securely sign in to MLS Portal.</p><a href="/contact">Contact MLS</a></noscript></section></main></div>');
      await writeFile(join(dist, "portal-entry.html"), portalEntry);
      await writeFile(join(dist, "portal-release.json"), JSON.stringify({ release: process.env.VERCEL_GIT_COMMIT_SHA || "" }));


      for (const [path, meta] of published) {
        // This profile is a separately authored static HTML page in public/mentor-profile/index.html.
        // Do not overwrite it with a generated React fallback page.
        if (path === "/mentor-profile") continue;
        if (path === "/") {
          await writeFile(join(dist, "index.html"), await replaceHead(template, path, meta, published));
          continue;
        }
        const output = join(dist, `${path.slice(1)}.html`);
        await mkdir(dirname(output), { recursive: true });
        await writeFile(output, await replaceHead(template, path, meta, published));
      }

      // Sitemap is generated at request time by /api/sitemap so scheduled
      // articles appear at New York midnight without deploying new code.
    },
  };
}
