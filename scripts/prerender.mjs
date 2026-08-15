/**
 * Static-site generation step.
 *
 * Runs after `vite build` (client) and `vite build --ssr` (server). For each
 * route it renders the React tree to HTML, injects the route's own <head> tags
 * and JSON-LD into the built shell, and writes dist/<route>/index.html.
 *
 * The point is that crawlers — especially AI crawlers, which do not execute
 * JavaScript at all — receive complete content and metadata in the raw
 * response instead of an empty <div id="root">.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

// pathToFileURL, not a raw path: on Windows an absolute path like C:\... is
// rejected by the ESM loader as an unsupported URL scheme.
const { render, getAllRoutes } = await import(
  pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href
);

const shell = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

/** Escapes `<` so a value can never break out of a <script> block. */
const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

/** Escapes text destined for an HTML attribute value. */
const attr = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const OG_IMAGE =
  'https://res.cloudinary.com/duq3tnoxh/image/upload/f_auto,q_auto,w_1200,h_630,c_fill/v1779542505/Job_Scrapping_wthzwu.png';

function headFor(meta) {
  const tags = [
    `<title>${attr(meta.title)}</title>`,
    `<meta name="description" content="${attr(meta.description)}" />`,
    `<link rel="canonical" href="${attr(meta.canonical)}" />`,
    `<meta property="og:type" content="${attr(meta.ogType)}" />`,
    `<meta property="og:title" content="${attr(meta.title)}" />`,
    `<meta property="og:description" content="${attr(meta.description)}" />`,
    `<meta property="og:url" content="${attr(meta.canonical)}" />`,
    `<meta property="og:image" content="${attr(OG_IMAGE)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:site_name" content="Alyan Ali" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${attr(meta.title)}" />`,
    `<meta name="twitter:description" content="${attr(meta.description)}" />`,
    `<meta name="twitter:image" content="${attr(OG_IMAGE)}" />`,
    ...meta.jsonLd.map(
      (block) => `<script type="application/ld+json">${safeJson(block)}</script>`
    )
  ];
  return tags.join('\n    ');
}

/** Route path -> file to write. '/' -> dist/index.html, '/a/b' -> dist/a/b/index.html */
const outputFileFor = (routePath) =>
  routePath === '/'
    ? path.join(distDir, 'index.html')
    : path.join(distDir, routePath.replace(/^\//, ''), 'index.html');

const routes = getAllRoutes();
let written = 0;

for (const meta of routes) {
  const appHtml = render(meta.path);

  const html = shell
    // Replace the placeholder head block emitted by index.html.
    .replace('<!--seo-head-->', headFor(meta))
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  if (html === shell) {
    throw new Error(`Injection failed for ${meta.path} — shell markers not found.`);
  }

  const outFile = outputFileFor(meta.path);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  written += 1;
  console.log(`  prerendered ${meta.path} -> ${path.relative(root, outFile)}`);
}

console.log(`\n✓ prerendered ${written} routes`);
// dist-ssr is cleaned up by gen-seo-files.mjs, which runs next and needs it.
