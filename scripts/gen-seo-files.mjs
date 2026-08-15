/**
 * Generates robots.txt, sitemap.xml and llms.txt into dist/.
 *
 * Driven by the same getAllRoutes() the prerenderer uses, so the sitemap can
 * never drift out of sync with the pages that actually exist.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

// SITE_URL and LASTMOD come from config.ts via the SSR bundle so the sitemap
// can never disagree with the canonical tags or the schema dateModified.
const { getAllRoutes, SITE_URL, SITE_LAST_MODIFIED: LASTMOD } = await import(
  pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href
);

const routes = getAllRoutes();

/* ----------------------------- robots.txt ----------------------------- */
// AI search crawlers are explicitly allowed: being cited by ChatGPT,
// Perplexity and Claude requires them to be able to fetch the pages at all.
// Note GPTBot/ClaudeBot/PerplexityBot obey robots.txt; user-triggered fetchers
// (ChatGPT-User, Google-Agent) ignore it by design and cannot be blocked here.
const robots = `# robots.txt — ${SITE_URL}

User-agent: *
Allow: /

# --- AI search crawlers (allowed for AI answer visibility) ---
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

/* ----------------------------- sitemap.xml ---------------------------- */
const priorityFor = (p) => (p === '/' ? '1.0' : p === '/projects' ? '0.9' : '0.8');
const changefreqFor = (p) => (p === '/' ? 'monthly' : 'monthly');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${r.canonical}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${changefreqFor(r.path)}</changefreq>
    <priority>${priorityFor(r.path)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

/* ------------------------------ llms.txt ------------------------------ */
// Kept for non-Google AI crawlers. Google states plainly that it ignores
// llms.txt and that the file neither helps nor harms Search visibility, so
// this is a low-cost bet, not a ranking lever.
const projectRoutes = routes.filter((r) => r.path.startsWith('/projects/'));
const llms = `# Alyan Ali — AI Engineer

> AI Engineer based in Karachi, Pakistan. Builds agentic AI systems, AI voice
> agents, and workflow automation for businesses. ${projectRoutes.length} documented client
> projects spanning workflow automation, voice AI, and agentic AI.

## Core pages
- [Home](${SITE_URL}/): Profile, experience, technical skills, and contact.
- [All projects](${SITE_URL}/projects): Every case study, filterable by Automation, Voice AI, and Agentic AI.

## Project case studies
${projectRoutes.map((r) => `- [${r.title.split(' — ')[0]}](${r.canonical}): ${r.description}`).join('\n')}

## Key facts
- Name: Alyan Ali
- Role: AI Engineer at Barq Digital (Aug 2025 – present)
- Location: Karachi, Pakistan
- Education: BS Computer Science, Dawood University of Engineering and Technology
- Specialisms: agentic AI, AI voice agents, workflow automation, RAG, ETL pipelines
- Primary tools: n8n, LangGraph, LangChain, VAPI, ElevenLabs, Next.js, FastAPI, Supabase, PostgreSQL
- Contact: alyankhi124@gmail.com
- LinkedIn: https://www.linkedin.com/in/alyan-ali-560910268
- GitHub: https://github.com/Alyan130
`;

fs.writeFileSync(path.join(distDir, 'robots.txt'), robots);
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(distDir, 'llms.txt'), llms);

console.log(`  wrote robots.txt, sitemap.xml (${routes.length} urls), llms.txt`);

// Last step in the build: the SSR bundle is a build artifact, not deployable output.
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
