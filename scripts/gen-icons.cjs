const si = require('simple-icons');
const fs = require('fs');

// slug -> optional hex override for legibility on the near-black background
const WANT = {
  n8n: null,
  make: '#B37CFF',
  zapier: null,
  nextdotjs: '#FFFFFF',
  react: null,
  fastapi: null,
  python: null,
  docker: null,
  googlegemini: null,
  langchain: null,
  claude: null,
  postgresql: '#6C8EEC',
  mongodb: null,
  neo4j: '#6FA8DC',
  supabase: null,
  selenium: null,
  airtable: null,
  hubspot: null,
  elevenlabs: '#FFFFFF',
  git: null,
  github: '#E6E6E6',
  langgraph: null,
  modelcontextprotocol: '#FFFFFF',
};

const key = (s) => 'si' + s.charAt(0).toUpperCase() + s.slice(1);

const entries = Object.entries(WANT).map(([slug, override]) => {
  const ic = si[key(slug)];
  if (!ic) throw new Error('missing icon: ' + slug);
  return { slug, title: ic.title, hex: override || '#' + ic.hex, path: ic.path };
});

const body = entries
  .map(
    (e) =>
      `  ${e.slug}: {\n    title: ${JSON.stringify(e.title)},\n    hex: ${JSON.stringify(
        e.hex
      )},\n    path: ${JSON.stringify(e.path)}\n  }`
  )
  .join(',\n');

const out = `/**
 * Official brand marks, extracted from the \`simple-icons\` package at build time
 * so the paths are authentic and nothing is fetched from a third-party CDN at
 * runtime. Regenerate with scripts/gen-icons.cjs if the stack changes.
 *
 * Some \`hex\` values are overridden from the official brand colour where the
 * real one (e.g. Next.js #000000) would be invisible on the dark background.
 */
export interface BrandIcon {
  title: string;
  hex: string;
  path: string;
}

export const BRAND: Record<string, BrandIcon> = {
${body}
};
`;

fs.writeFileSync(process.argv[2], out);
console.log('wrote ' + entries.length + ' brand icons to ' + process.argv[2]);
