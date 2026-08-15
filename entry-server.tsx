import React from 'react';
import { renderToString } from 'react-dom/server';
// React Router v7 exports StaticRouter from `react-router` itself; the old
// `react-router-dom/server` subpath no longer exists.
import { StaticRouter } from 'react-router';
import App from './App';

/**
 * Renders one route to an HTML string at build time.
 * Called by scripts/prerender.mjs once per route.
 */
export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  );
}

export { getAllRoutes } from './seo';
// Re-exported so gen-seo-files.mjs uses the same date as the schema and the
// visible "Last updated" line, instead of computing its own.
export { SITE_LAST_MODIFIED, SITE_URL } from './config';
