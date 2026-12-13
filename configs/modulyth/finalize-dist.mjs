/**
 * Post-build step for the Modulyth Satellite Tracker (pnpm run build:modulyth).
 *
 * The build profile can swap logos, styles and settings, but not the page
 * metadata, the PWA manifest or the response headers. KeepTrack's trademark
 * terms allow "powered by KeepTrack" but not KeepTrack as the product name, so
 * this rewrites those files in dist/ and installs the Modulyth icons.
 *
 * Each replacement must match exactly once: if upstream changes index.html the
 * build fails here instead of silently shipping KeepTrack branding.
 */
import { copyFileSync, cpSync, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const profileDir = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(profileDir, '../../dist');

const SITE_URL = 'https://tracker.modulyth.com/';
const NAME = 'Satellite Tracker | Modulyth';
const DESCRIPTION =
  'Live 3D satellite tracker on Modulyth: positions, orbits, passes and sensors for the full satellite catalog. Powered by KeepTrack (AGPL-3.0).';

function replaceOnce(text, pattern, replacement, label) {
  const matches = text.match(new RegExp(pattern.source, `${pattern.flags.replace('g', '')}g`)) ?? [];

  if (matches.length !== 1) {
    throw new Error(`[modulyth] expected exactly one match for ${label} in dist/index.html, found ${matches.length}`);
  }

  return text.replace(pattern, replacement);
}

// --- index.html metadata -----------------------------------------------------
const indexPath = join(distDir, 'index.html');
let html = readFileSync(indexPath, 'utf8');

const ldJson = JSON.stringify(
  {
    '@context': 'https://schema.org/',
    '@type': 'WebApplication',
    name: NAME,
    url: SITE_URL,
    description: DESCRIPTION,
    applicationCategory: 'EducationalApplication',
    isBasedOn: {
      '@type': 'SoftwareApplication',
      name: 'KeepTrack',
      url: 'https://github.com/thkruz/keeptrack.space',
      license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    },
    codeRepository: 'https://github.com/kunkang777/keeptrack.space',
  },
  null,
  2,
);

html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${SITE_URL}" />`, 'canonical link');
html = replaceOnce(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${DESCRIPTION}" />`, 'meta description');
html = replaceOnce(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${NAME}" />`, 'og:title');
html = replaceOnce(html, /<meta property="og:site_name" content="[^"]*"\s*\/?>/, '<meta property="og:site_name" content="Modulyth" />', 'og:site_name');
html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${SITE_URL}" />`, 'og:url');
html = replaceOnce(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${DESCRIPTION}" />`, 'og:description');
// The preview image is KeepTrack's own marketing shot; drop it rather than reuse it.
html = html.replace(/[ \t]*<meta property="og:image(?::[a-z]+)?" content="[^"]*"\s*\/?>\r?\n?/g, '');
html = replaceOnce(
  html,
  /<meta name="apple-mobile-web-app-title" content="[^"]*"\s*\/?>/,
  '<meta name="apple-mobile-web-app-title" content="Sat Tracker" />',
  'apple-mobile-web-app-title',
);
html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${NAME}</title>`, '<title>');
html = replaceOnce(
  html,
  /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
  `<script type="application/ld+json">\n${ldJson}\n    </script>`,
  'ld+json block',
);

writeFileSync(indexPath, html);

// --- PWA manifest -----------------------------------------------------------
const manifestPath = join(distDir, 'manifest.webmanifest');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

manifest.name = NAME;
manifest.short_name = 'Sat Tracker';
manifest.description = 'Live 3D satellite tracker. Powered by KeepTrack.';
for (const shot of manifest.screenshots ?? []) {
  shot.label = 'Satellite Tracker';
}
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

// --- Images and headers -------------------------------------------------------
// brand/ mirrors dist/: each file replaces the KeepTrack image at the same path
// (PWA icons, and the logo the build emits for the mobile menu bar).
const brandDir = join(profileDir, 'brand');

cpSync(brandDir, distDir, {
  recursive: true,
  filter: (src) => {
    const rel = relative(brandDir, src);

    if (statSync(src).isFile() && !existsSync(join(distDir, rel))) {
      throw new Error(`[modulyth] brand/${rel} has no counterpart in dist/; upstream may have renamed it`);
    }

    return true;
  },
});

copyFileSync(join(profileDir, '_headers'), join(distDir, '_headers'));

console.log('[modulyth] Rebranded dist/index.html and manifest, installed brand images and _headers.');
