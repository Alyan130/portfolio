/**
 * Per-route SEO metadata: title, description, canonical, Open Graph and JSON-LD.
 *
 * The prerenderer calls `getRouteMeta(path)` for every route and injects the
 * result into the HTML shell, so each URL ships its own <head>. This has to be
 * server-rendered rather than set from JavaScript: AI crawlers (GPTBot,
 * ClaudeBot, PerplexityBot) do not execute JS, and Google defers JS-injected
 * structured data to a second rendering pass.
 */
import { PROJECTS } from './constants';
import { Project } from './types';
import {
  SITE_URL,
  SITE_NAME,
  AUTHOR_NAME,
  AUTHOR_ROLE,
  SOCIAL_PROFILES,
  SITE_LAST_MODIFIED,
  absoluteUrl
} from './config';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  /** JSON-LD graph objects for this route. */
  jsonLd: object[];
  /** og:type — 'profile' for the homepage, 'article' for case studies. */
  ogType: string;
}

/** Default share image. Not shown on-page; used only for social/link previews. */
const OG_IMAGE =
  'https://res.cloudinary.com/duq3tnoxh/image/upload/f_auto,q_auto,w_1200,h_630,c_fill/v1779542505/Job_Scrapping_wthzwu.png';

export const DEFAULT_OG_IMAGE = OG_IMAGE;

/** The Person entity, referenced by @id from every page so engines resolve one identity. */
const PERSON_ID = `${SITE_URL}/#person`;

const personEntity = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: AUTHOR_NAME,
  jobTitle: AUTHOR_ROLE,
  description:
    'AI Engineer who builds agentic AI systems, voice agents, and automation pipelines for businesses.',
  url: `${SITE_URL}/`,
  // sameAs is the entity-disambiguation signal: it tells search and AI engines
  // that this Alyan Ali is the same person as these profiles, not a namesake.
  sameAs: SOCIAL_PROFILES,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Karachi',
    addressCountry: 'PK'
  },
  worksFor: { '@type': 'Organization', name: 'Barq Digital' },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'Dawood University of Engineering and Technology'
  },
  knowsAbout: [
    'AI Automation',
    'Agentic AI',
    'AI Voice Agents',
    'Retrieval-Augmented Generation',
    'n8n',
    'LangGraph',
    'Next.js',
    'Supabase',
    'Web Scraping',
    'ETL Pipelines'
  ]
};

const websiteEntity = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: `${SITE_NAME} — ${AUTHOR_ROLE}`,
  publisher: { '@id': PERSON_ID },
  inLanguage: 'en'
};

const breadcrumb = (trail: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path)
  }))
});

/** Trims to a clean length for meta descriptions without cutting mid-word. */
const clamp = (text: string, max = 155): string => {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= max) return collapsed;
  return `${collapsed.slice(0, collapsed.lastIndexOf(' ', max - 1))}…`;
};

export const projectPath = (project: Project) => `/projects/${project.slug}`;

/* ------------------------------------------------------------------ */
/* Route metadata                                                       */
/* ------------------------------------------------------------------ */

const homeMeta = (): RouteMeta => ({
  path: '/',
  title: `${AUTHOR_NAME} — ${AUTHOR_ROLE} & Automation Specialist | Karachi`,
  description:
    'AI Engineer building agentic AI systems, voice agents, and automation pipelines with n8n, LangGraph, VAPI and Next.js. 12 shipped client projects.',
  canonical: `${SITE_URL}/`,
  ogType: 'profile',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@graph': [
        websiteEntity,
        {
          '@type': 'ProfilePage',
          '@id': `${SITE_URL}/#profilepage`,
          url: `${SITE_URL}/`,
          name: `${AUTHOR_NAME} — ${AUTHOR_ROLE}`,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': PERSON_ID },
          mainEntity: { '@id': PERSON_ID },
          dateModified: SITE_LAST_MODIFIED,
          inLanguage: 'en'
        },
        personEntity
      ]
    }
  ]
});

const projectsIndexMeta = (): RouteMeta => ({
  path: '/projects',
  title: `AI & Automation Projects — ${AUTHOR_NAME}`,
  // Kept descriptive even though the on-page subtitle is now short: this text
  // is never shown on the page, only in search results, where detail earns clicks.
  description: clamp(
    `My contributions to AI solutions: ${PROJECTS.length} client systems across workflow automation, agentic AI, full stack AI, and AI voice agents.`
  ),
  canonical: absoluteUrl('/projects'),
  ogType: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl('/projects')}#collectionpage`,
          url: absoluteUrl('/projects'),
          name: `AI & Automation Projects by ${AUTHOR_NAME}`,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': PERSON_ID },
          dateModified: SITE_LAST_MODIFIED,
          inLanguage: 'en',
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: PROJECTS.length,
            itemListElement: PROJECTS.map((project, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: project.title,
              url: absoluteUrl(projectPath(project))
            }))
          }
        },
        breadcrumb([
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' }
        ])
      ]
    }
  ]
});

const projectMeta = (project: Project): RouteMeta => {
  const url = absoluteUrl(projectPath(project));
  return {
    path: projectPath(project),
    title: `${project.title} — ${project.category} Case Study | ${AUTHOR_NAME}`,
    description: clamp(`${project.outcome} Built with ${project.techStack.join(', ')}.`),
    canonical: url,
    ogType: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            // The case study document itself.
            '@type': 'Article',
            '@id': `${url}#article`,
            headline: `${project.title} — ${project.category} Case Study`,
            description: clamp(project.problem, 250),
            url,
            author: { '@id': PERSON_ID },
            publisher: { '@id': PERSON_ID },
            isPartOf: { '@id': `${SITE_URL}/#website` },
            datePublished: SITE_LAST_MODIFIED,
            dateModified: SITE_LAST_MODIFIED,
            inLanguage: 'en',
            keywords: project.techStack.join(', '),
            // The system the case study is about.
            about: {
              '@type': 'SoftwareApplication',
              name: project.title,
              applicationCategory: 'BusinessApplication',
              description: clamp(project.outcome, 250),
              operatingSystem: 'Web',
              author: { '@id': PERSON_ID }
            }
          },
          breadcrumb([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.title, path: projectPath(project) }
          ])
        ]
      }
    ]
  };
};

/** Every route the prerenderer should emit. */
export const getAllRoutes = (): RouteMeta[] => [
  homeMeta(),
  projectsIndexMeta(),
  ...PROJECTS.map(projectMeta)
];

export const getRouteMeta = (path: string): RouteMeta | undefined =>
  getAllRoutes().find((route) => route.path === path);
