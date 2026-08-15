import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowUpRight, 
  Download, 
  MapPin, 
  Linkedin,
  Copy,
  Phone,
  Github,
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { 
  PROJECTS, 
  EXPERIENCE,
  EDUCATION,
  STACK,
  AWARDS, 
  RECOMMENDATIONS, 
  ARTICLES 
} from './constants';
import { Routes, Route, Link, useParams, useLocation } from 'react-router-dom';
import { Project, StackTool } from './types';
import { BRAND } from './utils/brandIcons';
import { SOCIAL_PROFILES, SITE_LAST_MODIFIED } from './config';

/** "a, b and c" — reads as prose in the summary sentence instead of a raw list. */
const listPhrase = (items: string[]): string =>
  items.length <= 1
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/** "a"/"an" by leading vowel sound, so "an Agentic AI system" reads correctly. */
const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/**
 * Full-page case study for a single project.
 *
 * Structured for AI answer engines as much as for humans:
 *  - a self-contained summary in the first 30% of the page, since roughly 44%
 *    of AI citations are drawn from that region and an extracted passage has
 *    to make sense without the surrounding page;
 *  - question-shaped H2s, which match how people actually phrase queries;
 *  - a visible "last updated" date, because recency weighs heavily in AI
 *    citation selection;
 *  - links to sibling projects so no case study is a crawl dead end.
 */
const CaseStudy: React.FC<{ project: Project }> = ({ project }) => {
  const related = PROJECTS.filter(
    (p) => p.category === project.category && p.slug !== project.slug
  ).slice(0, 3);

  return (
    <div className="max-w-[850px] mx-auto px-4 sm:px-6 py-12 md:py-20 flex flex-col gap-10 sm:gap-12">
      {/* A real link, not history.back(): a visitor arriving straight from search
          or an AI citation has no history to go back to. */}
      <Link
        to="/projects"
        className="flex items-center gap-2 text-sm text-secondary hover:text-white transition-colors w-fit group p-2 -ml-2"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>All projects</span>
      </Link>

      <header className="flex flex-col gap-4">
        <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest bg-zinc-900 border border-border px-3 py-1 rounded-full w-fit">
          {project.category}
        </span>
        <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">{project.title}</h1>

        {/* The citable summary block. Self-contained on purpose: everything an
            engine needs to quote this project sits in one paragraph. */}
        <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
          <strong className="font-semibold text-white">{project.title}</strong> is {article(project.category)}{' '}
          {project.category} system built by Alyan Ali using {listPhrase(project.techStack)}. {project.outcome}
        </p>

        <div className="flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1.5 bg-zinc-900 border border-border rounded-lg text-xs sm:text-sm font-medium text-zinc-300"
            >
              {tech}
            </span>
          ))}
        </div>

        <p className="text-xs text-tertiary font-mono">Last updated {SITE_LAST_MODIFIED}</p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-white">
          What problem did {project.title} solve?
        </h2>
        <p className="text-sm sm:text-base text-secondary leading-relaxed">{project.problem}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-white">How I built it</h2>
        <ul className="flex flex-col gap-2.5">
          {project.whatIBuilt.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 mt-2 shrink-0" />
              <span className="leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-white">What was the result?</h2>
        <p className="text-sm sm:text-base text-secondary leading-relaxed p-4 bg-zinc-900/30 rounded-xl border border-border/80">
          {project.outcome}
        </p>
      </section>

      {related.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base sm:text-lg font-semibold text-white">Related {project.category} projects</h2>
          <ul className="flex flex-col gap-2">
            {related.map((p) => (
              <li key={p.slug}>
                <Link
                  to={`/projects/${p.slug}`}
                  className="text-sm sm:text-base text-secondary hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                >
                  {p.title}
                  <ArrowUpRight className="w-3.5 h-3.5 text-tertiary group-hover:text-white transition-colors" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="flex justify-between items-center gap-4 text-xs sm:text-sm text-tertiary pt-8 border-t border-border">
        <p>© Copyright 2025 Alyan Ali</p>
      </footer>
    </div>
  );
};

/**
 * Combined Experience / Education timeline. Both lists feed one vertical rail
 * so the reader sees a single chronology instead of two competing sections.
 */
const Timeline: React.FC = () => {
  const entries = [
    // Experience keeps its bulleted achievements; education stays a single
    // paragraph, exactly as each rendered before they shared one rail.
    ...EXPERIENCE.map((job) => ({
      period: job.period,
      heading: job.company,
      sub: job.role,
      points: job.description,
      bulleted: true
    })),
    ...EDUCATION.map((edu) => ({
      period: edu.period,
      heading: edu.degree,
      sub: edu.institution,
      points: [edu.description],
      bulleted: false
    }))
  ];

  if (entries.length === 0) return null;

  return (
    <section>
      <div className="flex items-center gap-4 mb-8">
        <h2 className="text-lg sm:text-xl font-medium whitespace-nowrap">Experience / Education</h2>
        <div className="h-px flex-grow bg-border" />
      </div>

      <ol className="relative flex flex-col gap-10 sm:gap-12">
        {/* The rail. Inset matches the marker's centre so the line runs through it. */}
        <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />

        {entries.map((entry, index) => (
          <li key={index} className="relative pl-8 sm:pl-10 flex flex-col gap-4">
            <span
              aria-hidden="true"
              className="absolute left-0 top-2 w-[11px] h-[11px] rounded-full border border-zinc-500 bg-background"
            />

            <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-1 sm:gap-4">
              <div>
                <h3 className="font-medium text-primary text-lg leading-tight">{entry.heading}</h3>
                <p className="text-sm sm:text-base text-secondary">{entry.sub}</p>
              </div>
              <span className="text-xs text-tertiary font-mono sm:pt-1 shrink-0">{entry.period}</span>
            </div>

            {entry.bulleted ? (
              <ul className="list-disc list-outside ml-4 space-y-2 text-sm sm:text-base text-secondary marker:text-tertiary">
                {entry.points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            ) : (
              entry.points.map((point, i) => (
                <p key={i} className="text-sm sm:text-base text-secondary">
                  {point}
                </p>
              ))
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};

/**
 * Renders a tool's official brand mark when one exists in the generated BRAND
 * map, otherwise falls back to the lucide icon set on the tool. Brand paths are
 * inlined (not fetched), so chips paint with the rest of the section.
 */
const BrandMark: React.FC<{ tool: StackTool; className?: string }> = ({ tool, className }) => {
  const brand = tool.brand ? BRAND[tool.brand] : undefined;

  if (brand) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={brand.hex} role="img" aria-hidden="true">
        <path d={brand.path} />
      </svg>
    );
  }

  const Icon = tool.icon;
  return Icon ? <Icon className={`${className ?? ''} ${tool.iconColor ?? ''}`} aria-hidden="true" /> : null;
};

/**
 * Skills slider: one panel per skill group, each holding a row of tool chips.
 * Uses native CSS scroll-snap so touch swiping works for free; the arrow
 * buttons and dots drive the same scroll container rather than a second source
 * of truth, so the indicator can never disagree with what is on screen.
 */
const StackSlider: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.max(0, Math.min(index, STACK.length - 1));
    track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
  };

  // Derive the active panel from real scroll position so swipes stay in sync.
  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  // Panel width is a fraction of the track, so a viewport resize leaves
  // scrollLeft pointing between two panels. Re-align to the active one.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const realign = () => {
      track.scrollTo({ left: active * track.clientWidth, behavior: 'auto' });
    };
    window.addEventListener('resize', realign);
    return () => window.removeEventListener('resize', realign);
  }, [active]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg sm:text-xl lg:text-2xl font-medium">Technical Skills</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Previous skill group"
            className="p-1.5 rounded-lg bg-zinc-900 border border-border text-secondary enabled:hover:text-white enabled:hover:border-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => goTo(active + 1)}
            disabled={active === STACK.length - 1}
            aria-label="Next skill group"
            className="p-1.5 rounded-lg bg-zinc-900 border border-border text-secondary enabled:hover:text-white enabled:hover:border-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
      >
        {STACK.map((group) => (
          <div key={group.name} className="w-full shrink-0 snap-start pr-px">
            {/* h-full + the flex track's default align-items:stretch keeps every
                panel the height of the tallest group, with no magic numbers. */}
            <div className="h-full rounded-2xl border border-border bg-zinc-900/20 p-5 sm:p-7 lg:p-9 flex flex-col gap-5 sm:gap-6 lg:gap-7">
              <div>
                <h3 className="text-base sm:text-lg lg:text-xl font-medium text-primary leading-tight">{group.name}</h3>
                <p className="text-xs sm:text-sm lg:text-base text-secondary mt-1">{group.description}</p>
              </div>

              <div className="flex flex-wrap gap-2 sm:gap-2.5 lg:gap-3">
                {group.tools.map((tool) => (
                  <span
                    key={tool.name}
                    className="group/tool inline-flex items-center gap-2 lg:gap-2.5 pl-2.5 pr-3.5 py-1.5 sm:pl-3 sm:pr-4 sm:py-2 lg:pl-3.5 lg:pr-5 lg:py-2.5 rounded-full bg-card border border-border hover:border-zinc-600 hover:bg-zinc-900/70 transition-colors cursor-default select-none"
                  >
                    <BrandMark
                      tool={tool}
                      className="w-4 h-4 sm:w-[18px] sm:h-[18px] lg:w-5 lg:h-5 shrink-0 transition-transform group-hover/tool:scale-110"
                    />
                    <span className="text-xs sm:text-sm lg:text-base font-medium text-zinc-300 group-hover/tool:text-white transition-colors whitespace-nowrap">
                      {tool.name}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2">
        {STACK.map((group, index) => (
          <button
            key={group.name}
            onClick={() => goTo(index)}
            aria-label={`Show ${group.name}`}
            aria-current={index === active}
            className={`h-1.5 rounded-full transition-all ${
              index === active ? 'w-6 bg-zinc-200' : 'w-1.5 bg-zinc-700 hover:bg-zinc-500'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Image-less project card: title, a short hook, and the tech stack as chips.
 *
 * Rendered as a real <Link> (an <a href>) rather than a button with a click
 * handler — crawlers and AI bots follow hrefs, so this is what makes the case
 * study pages discoverable rather than orphaned.
 */
const CompactProjectCard: React.FC<{ project: Project }> = ({ project }) => (
  <Link
    to={`/projects/${project.slug}`}
    className="group text-left w-full h-full flex flex-col gap-3 p-4 sm:p-5 rounded-xl bg-card border border-border hover:border-zinc-700 hover:bg-zinc-900/40 transition-colors"
  >
    <div className="flex items-start justify-between gap-3">
      <h3 className="font-semibold text-base sm:text-lg text-primary leading-snug">{project.title}</h3>
      <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 text-tertiary group-hover:text-white transition-colors" />
    </div>

    <p className="text-sm text-secondary leading-relaxed line-clamp-3">{project.problem}</p>

    <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
      {project.techStack.map((tech) => (
        <span
          key={tech}
          className="px-2 py-1 rounded border border-border bg-zinc-900/60 text-[10px] font-medium uppercase tracking-wider text-zinc-400 group-hover:text-zinc-300 transition-colors"
        >
          {tech}
        </span>
      ))}
    </div>
  </Link>
);

const HOME_PROJECT_TITLES = [
  "Medicare Data Pipeline",
  "Multi-tenant Podcast Content System",
  "Logistics Operations System",
  "AI Maintenance Dispatcher"
];
/**
 * Contact form. Posts to /api/contact, which is a serverless function that
 * holds the Resend key — the key must stay server-side, so the browser only
 * ever sees this fetch.
 */
const ContactForm: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    setStatus('sending');
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || 'Could not send the message. Please try again.');
        setStatus('error');
        return;
      }

      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setError('Network error — check your connection and try again.');
      setStatus('error');
    }
  };

  const inputClass =
    'w-full bg-card border border-border rounded-lg px-4 py-3.5 text-sm sm:text-base text-primary placeholder:text-tertiary focus:outline-none focus:border-zinc-600 transition-colors disabled:opacity-60';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <span className="text-xs text-tertiary block uppercase tracking-wider">Message Me</span>
      <div className="space-y-3">
        <input
          type="text"
          name="name"
          required
          maxLength={100}
          value={form.name}
          onChange={update('name')}
          disabled={status === 'sending'}
          placeholder="Your name"
          aria-label="Your name"
          className={inputClass}
        />
        <input
          type="email"
          name="email"
          required
          maxLength={200}
          value={form.email}
          onChange={update('email')}
          disabled={status === 'sending'}
          placeholder="Your email address"
          aria-label="Your email address"
          className={inputClass}
        />
        <textarea
          name="message"
          required
          maxLength={5000}
          rows={5}
          value={form.message}
          onChange={update('message')}
          disabled={status === 'sending'}
          placeholder="Tell me about your project..."
          aria-label="Your message"
          className={`${inputClass} resize-none`}
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full bg-white text-black font-semibold text-sm sm:text-base py-3.5 rounded-lg hover:bg-zinc-200 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          {status === 'sending' ? 'Sending…' : 'Send Message'}
        </button>

        <div aria-live="polite" className="min-h-[1.25rem]">
          {status === 'sent' && (
            <p className="text-sm text-green-400">Thanks — your message is on its way. I'll reply soon.</p>
          )}
          {status === 'error' && <p className="text-sm text-red-400">{error}</p>}
        </div>
      </div>
    </form>
  );
};

/** Shared page shell. Every route renders inside this. */
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-background text-primary selection:bg-zinc-800 selection:text-white font-sans overflow-x-hidden">
    {children}
  </div>
);

/** Scrolls to top on every route change, matching the old manual scrollTo calls. */
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
};

const SiteFooter: React.FC<{ className?: string }> = ({ className = '' }) => (
  <footer
    className={`flex flex-col sm:flex-row justify-between items-center gap-4 text-xs sm:text-sm text-tertiary pt-8 border-t border-border ${className}`}
  >
    <p>© Copyright 2025 Alyan Ali</p>
  </footer>
);

/* ------------------------------------------------------------------ */
/* /projects/:slug — case study                                        */
/* ------------------------------------------------------------------ */

export const CaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) return <NotFoundPage />;

  return (
    <Layout>
      <CaseStudy project={project} />
    </Layout>
  );
};

/* ------------------------------------------------------------------ */
/* /projects — all projects, filtered by category                      */
/* ------------------------------------------------------------------ */

type Filter = 'All' | Project['category'];

export const ProjectsPage: React.FC = () => {
  // Defaults to 'All' deliberately: the prerendered HTML for this page then
  // contains a link to every case study, so crawlers can reach all 12 from
  // here rather than only the projects in one preselected tab.
  const [filter, setFilter] = useState<Filter>('All');

  const visibleProjects =
    filter === 'All' ? PROJECTS : PROJECTS.filter((project) => project.category === filter);

  return (
    <Layout>
      <div className="max-w-[850px] mx-auto px-4 sm:px-6 py-12 md:py-20 flex flex-col gap-8 sm:gap-10">
        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-secondary hover:text-white transition-colors w-fit group p-2 -ml-2"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </Link>

        <div className="flex flex-col gap-2 mb-2">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight">AI &amp; Automation Projects</h1>
          <p className="text-base sm:text-lg text-secondary">My contributions to AI solutions.</p>
        </div>

        {/* Category filter chips */}
        <div className="flex flex-wrap gap-2.5 mb-6">
          {(['All', 'Automation', 'Agentic AI', 'Full Stack AI', 'Voice AI'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              aria-pressed={filter === cat}
              className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 border ${
                filter === cat
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                  : 'bg-zinc-900/40 text-zinc-400 border-border/60 hover:text-white hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Same grid and same card component as the home page, so cards are
            identical in size and layout across both views. */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleProjects.map((project) => (
            <CompactProjectCard key={project.slug} project={project} />
          ))}
        </div>

        <SiteFooter className="mt-auto" />
      </div>
    </Layout>
  );
};

/* ------------------------------------------------------------------ */
/* 404                                                                  */
/* ------------------------------------------------------------------ */

export const NotFoundPage: React.FC = () => (
  <Layout>
    <div className="max-w-[850px] mx-auto px-4 sm:px-6 py-20 flex flex-col gap-6 items-start">
      <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-base text-secondary">That page doesn't exist. Try the projects index instead.</p>
      <Link
        to="/projects"
        className="flex items-center gap-2 text-sm text-secondary hover:text-white transition-colors group p-2 -ml-2"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>All projects</span>
      </Link>
    </div>
  </Layout>
);

/* ------------------------------------------------------------------ */
/* / — home                                                             */
/* ------------------------------------------------------------------ */

export const HomePage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState('');

  const homeProjects = HOME_PROJECT_TITLES.map((title) =>
    PROJECTS.find((p) => p.title.toLowerCase() === title.toLowerCase())
  ).filter((p): p is Project => p !== undefined);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToContact = () => {
    document.getElementById('lets-talk')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Layout>
      <div className="max-w-[850px] mx-auto px-4 sm:px-6 py-8 sm:py-20 flex flex-col gap-14 sm:gap-18">
        {/* Header Section */}
        <header className="flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight">Alyan Ali</h1>
                <p className="text-base sm:text-lg text-secondary">AI Engineer</p>
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-sm text-secondary mt-1">
                  <MapPin className="w-4 h-4" />
                  <span>Karachi, Pakistan</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] sm:text-xs text-green-500 font-medium bg-green-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Available for work
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-row md:flex-col justify-center gap-3 shrink-0">
              <button
                onClick={scrollToContact}
                className="flex flex-1 md:flex-none items-center justify-center md:justify-start gap-2 text-sm text-secondary hover:text-white transition-colors group p-2 bg-zinc-900 md:bg-transparent border border-border md:border-none rounded-lg"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Contact Me</span>
              </button>
              <a
                href="/alyan_ali_resume.pdf"
                download="alyan_ali_resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 md:flex-none items-center justify-center md:justify-start gap-2 text-sm text-secondary hover:text-white transition-colors p-2 bg-zinc-900 md:bg-transparent border border-border md:border-none rounded-lg"
              >
                <Download className="w-4 h-4" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm border-t border-border pt-6">
            <a
              href="mailto:alyankhi124@gmail.com"
              className="flex items-center gap-2 text-secondary hover:text-white transition-colors p-1"
            >
              <Copy className="w-4 h-4" />
              <span className="truncate max-w-[200px] sm:max-w-none">alyankhi124@gmail.com</span>
            </a>
            <div className="flex items-center gap-6 sm:gap-4">
              <a
                href={SOCIAL_PROFILES[0]}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-secondary hover:text-white transition-colors p-1"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
              <a
                href={SOCIAL_PROFILES[1]}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-secondary hover:text-white transition-colors p-1"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            </div>
          </div>
        </header>

        {/* About Me */}
        <section>
          <h2 className="text-lg sm:text-xl font-medium mb-4">About me</h2>
          <div className="text-secondary text-sm sm:text-base leading-relaxed space-y-4">
            <p>
              Hi, I'm Alyan Ali. I build practical AI systems and automations that help businesses save time, improve
              operations, and scale efficiently.
            </p>
            <p>
              My approach is simple: I first understand the problem, gather the requirements, and then identify where AI
              and automation can actually add value.
            </p>
          </div>
        </section>

        {/* Projects */}
        {PROJECTS.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-medium">My Recent Work</h2>
              <Link
                to="/projects"
                className="text-sm text-secondary hover:text-white flex items-center gap-1 transition-colors p-1"
              >
                View all <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {homeProjects.map((project) => (
                <CompactProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </section>
        )}

        {/* Experience / Education */}
        <Timeline />

        {/* Stack */}
        {STACK.length > 0 && (
          <section>
            <StackSlider />
          </section>
        )}

        {/* Let's Talk */}
        <section id="lets-talk" className="scroll-mt-12 sm:scroll-mt-20">
          <h2 className="text-lg sm:text-xl font-medium mb-8">Let's talk</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
            <div className="space-y-6 sm:space-y-8">
              <div>
                <span className="text-xs text-tertiary block mb-1 uppercase tracking-wider">Local Time</span>
                <p className="text-lg sm:text-xl font-medium text-primary">{currentTime}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-6">
                <div>
                  <span className="text-xs text-tertiary block mb-1 uppercase tracking-wider">Email</span>
                  <a
                    href="mailto:alyankhi124@gmail.com"
                    className="text-sm sm:text-base text-secondary hover:text-white flex items-center gap-2 transition-colors break-all"
                  >
                    <Copy className="w-4 h-4 shrink-0" /> alyankhi124@gmail.com
                  </a>
                </div>

                <div>
                  <span className="text-xs text-tertiary block mb-1 uppercase tracking-wider">Phone</span>
                  <a
                    href="tel:03178384793"
                    className="text-sm sm:text-base text-secondary hover:text-white flex items-center gap-2 transition-colors"
                  >
                    <Phone className="w-4 h-4 shrink-0" /> 03178384793
                  </a>
                </div>
              </div>

              <div>
                <span className="text-xs text-tertiary block mb-3 uppercase tracking-wider">Social Channels</span>
                <div className="flex flex-wrap gap-4 sm:flex-col sm:gap-3">
                  <a
                    href={SOCIAL_PROFILES[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm sm:text-base text-secondary hover:text-white transition-colors"
                  >
                    <Linkedin className="w-4 h-4 shrink-0" /> LinkedIn
                  </a>
                  <a
                    href={SOCIAL_PROFILES[1]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm sm:text-base text-secondary hover:text-white transition-colors"
                  >
                    <Github className="w-4 h-4 shrink-0" /> GitHub
                  </a>
                </div>
              </div>
            </div>

            <ContactForm />
          </div>
        </section>

        <SiteFooter className="mb-8" />
      </div>
    </Layout>
  );
};

/* ------------------------------------------------------------------ */
/* Router                                                               */
/* ------------------------------------------------------------------ */

/** Route table, shared by the browser entry and the prerenderer. */
function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<CaseStudyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
