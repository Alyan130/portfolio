/**
 * Single source of truth for the deployed origin.
 *
 * Every absolute URL the site emits — canonical tags, og:url, JSON-LD @id,
 * sitemap entries, robots.txt — is built from this. Change it in one place if
 * the domain ever moves (e.g. to a custom domain) and rebuild.
 *
 * No trailing slash: helpers below add the path separator.
 */
export const SITE_URL = 'https://alyan-portfolio-au.vercel.app';

/** Builds an absolute URL from a site-root-relative path ('/', '/projects', ...). */
export const absoluteUrl = (path: string): string =>
  `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export const SITE_NAME = 'Alyan Ali';
export const AUTHOR_NAME = 'Alyan Ali';
export const AUTHOR_ROLE = 'AI Engineer';

/**
 * Profiles used for schema.org `sameAs`. These are the entity-disambiguation
 * signal that lets search and AI engines confirm the "Alyan Ali" on this site
 * is the same person as the one on LinkedIn/GitHub, rather than a name
 * collision. Keep in sync with the social links rendered in the header.
 */
export const SOCIAL_PROFILES = [
  // Canonical profile URLs — share/tracking query params stripped on purpose,
  // since sameAs should point at the stable identity URL.
  'https://www.linkedin.com/in/alyan-ali-560910268',
  'https://github.com/Alyan130'
  // No X/Twitter entry: the header link is still href="#", so there is no real
  // profile URL to assert. Add it here once the account exists.
];

/**
 * Last content update, surfaced as dateModified in schema, as the visible
 * "Last updated" line, and as <lastmod> in the sitemap.
 *
 * Computed at build time rather than hardcoded: AI engines weight recency
 * heavily (stale pages lose citation eligibility), and a literal date here
 * would drift out of sync with the sitemap on the very next rebuild.
 */
export const SITE_LAST_MODIFIED = new Date().toISOString().slice(0, 10);
