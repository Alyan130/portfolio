import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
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
  ChevronRight,
  Sun,
  Moon,
  Play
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
import { Project, StackTool, CaseStudy as CaseStudyData } from './types';
import { CASE_STUDIES } from './caseStudies';
import { BRAND } from './utils/brandIcons';
import { SOCIAL_PROFILES } from './config';
import ProjectCover from './ProjectCover';

/* ------------------------------------------------------------------ */
/* Theme — one switch for the whole site                               */
/* ------------------------------------------------------------------ */

type Theme = 'dark' | 'light';
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({
  theme: 'dark',
  toggleTheme: () => {}
});
const useTheme = () => useContext(ThemeContext);

/**
 * Colours are driven by `data-theme` on <html> (see index.css). An inline script
 * in index.html applies the saved value before paint; state starts as 'dark' so
 * the prerendered markup hydrates cleanly, then syncs from the attribute.
 */
const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (next === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // ignore storage errors
    }
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};

const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className={`flex items-center gap-1.5 text-xs text-secondary hover:text-primary border border-border hover:border-zinc-600 px-3 py-1.5 rounded-full transition-colors cursor-pointer ${className}`}
    >
      {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
      <span>{isLight ? 'Dark' : 'Light'}</span>
    </button>
  );
};

/** "a, b and c" — reads as prose in the summary sentence instead of a raw list. */
const listPhrase = (items: string[]): string =>
  items.length <= 1
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/** "a"/"an" by leading vowel sound, so "an AI system" reads correctly. */
const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/** Plural label for filter chips and "More … case studies". */
const CATEGORY_PLURAL: Record<Project['category'], string> = {
  'Business Automation': 'Business Automation',
  'AI System': 'AI Systems'
};

/** How the category reads mid-sentence: "a business automation", "an AI system". */
const CATEGORY_PHRASE: Record<Project['category'], string> = {
  'Business Automation': 'business automation',
  'AI System': 'AI system'
};

/**
 * Case study walkthrough video. Shows only the poster frame and a play button
 * until clicked, so no video bytes load unless the visitor asks for them.
 * The renders have no audio track, hence muted/playsInline.
 */
const CaseStudyVideo: React.FC<{ src: string; title: string }> = ({ src, title }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="mt-8">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--mr-border)] bg-[var(--mr-surface)]">
        {playing ? (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            poster={`${src}.jpg`}
            controls
            autoPlay
            muted
            playsInline
            preload="auto"
            aria-label={`${title} walkthrough video`}
          >
            <source src={`${src}.webm`} type="video/webm" />
            <source src={`${src}.mp4`} type="video/mp4" />
          </video>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title} walkthrough video`}
            className="group absolute inset-0 h-full w-full cursor-pointer"
          >
            <img
              src={`${src}.jpg`}
              alt=""
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
            <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/10" />
            <span aria-hidden="true" className="play-ring absolute left-1/2 top-1/2 -ml-8 -mt-8 h-16 w-16 rounded-full border-2 border-white/70" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#171717] shadow-lg transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-white">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-center text-sm font-sans text-[var(--mr-muted)]">
        A short walkthrough of {title}.
      </figcaption>
    </figure>
  );
};

/** Paragraphs in the reader's body style. */
const Paragraphs: React.FC<{ items: string[] }> = ({ items }) => (
  <div className="flex flex-col gap-5">
    {items.map((text, i) => (
      <p key={i} className="medium-reader-body">{text}</p>
    ))}
  </div>
);

const subheadClass = 'font-sans font-semibold text-[18px] sm:text-[20px] leading-7 text-[var(--mr-text)] mt-8 mb-3';

/**
 * Long-form case study body: problem -> goal -> build -> decisions (each with
 * its trade-off) -> what broke / what I learned -> results -> what's next.
 * Section ids match the table of contents in CaseStudy.
 */
const CaseStudyBody: React.FC<{ study: CaseStudyData }> = ({ study }) => (
  <>
    <section id="problem" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-4">1. The problem</h2>
      <Paragraphs items={study.problem} />
    </section>

    <section id="goal" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-4">2. What the system had to do</h2>
      <Paragraphs items={study.goal} />
    </section>

    <section id="built" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-4">3. How I built it</h2>
      {study.build.map((part, i) => (
        <div key={i}>
          {part.title && <h3 className={subheadClass}>{part.title}</h3>}
          <Paragraphs items={part.body} />
        </div>
      ))}
    </section>

    <section id="decisions" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-2">
        4. {study.decisions.length === 3 ? 'Three key decisions' : 'Key decisions'}
      </h2>
      {study.decisions.map((decision, i) => (
        <div key={decision.title}>
          <h3 className={subheadClass}>
            {i + 1}. {decision.title}
          </h3>
          <Paragraphs items={decision.body} />
          <p className="medium-reader-body mt-5 pl-5 border-l-2 border-[var(--mr-border)]">
            <strong className="font-sans font-semibold text-[var(--mr-text)]">Trade-off: </strong>
            {decision.tradeoff}
          </p>
        </div>
      ))}
    </section>

    <section id="lesson" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-4">5. {study.lesson.heading}</h2>
      <Paragraphs items={study.lesson.body} />
      {study.lesson.takeaway && (
        <blockquote className="medium-reader-quote my-8">{study.lesson.takeaway}</blockquote>
      )}
    </section>

    <section id="result" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-4">6. Results</h2>
      <Paragraphs items={study.results} />
    </section>

    <section id="next" {...reveal()} className="scroll-mt-20">
      <h2 className="medium-reader-h2 mb-4">7. What I’d improve next</h2>
      <Paragraphs items={study.next} />
    </section>
  </>
);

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

  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [activeSection, setActiveSection] = useState('problem');
  const study = CASE_STUDIES[project.slug];

  const tocSections = [
    { id: 'problem', label: 'The Problem' },
    ...(study
      ? [
          { id: 'goal', label: 'The Goal' },
          { id: 'built', label: 'How I Built It' },
          { id: 'decisions', label: 'Key Decisions' },
          { id: 'lesson', label: study.lesson.heading },
          { id: 'result', label: 'Results' },
          { id: 'next', label: 'What’s Next' },
        ]
      : [
          { id: 'built', label: 'How I Built It' },
          { id: 'result', label: 'The Result' },
        ]),
    ...(related.length > 0 ? [{ id: 'related', label: 'Related' }] : []),
  ];
  const sectionKey = tocSections.map((s) => s.id).join(',');

  useEffect(() => {
    const sectionIds = sectionKey.split(',');
    const handleScroll = () => {
      const scrollY = window.scrollY + 180;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollY) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sectionKey]);

  const borderClass = isLight ? 'border-[#e6e6e6]' : 'border-[#2e2e2e]';
  const mutedTextClass = isLight ? 'text-[#6b6b6b]' : 'text-[#a8a8a8]';
  const primaryTextClass = isLight ? 'text-[#242424]' : 'text-[#f2f2f2]';

  return (
    <div className={`medium-reader transition-colors duration-200 ${isLight ? 'medium-reader-light' : ''}`}>
      {/* Sticky 57px Medium-style top bar */}
      <nav
        aria-label="Case study navigation"
        className={`sticky top-0 z-50 h-[57px] backdrop-blur-sm border-b ${borderClass} ${
          isLight ? 'bg-white/95' : 'bg-[#171717]/95'
        } px-4 sm:px-6 flex items-center justify-between transition-colors duration-200`}
      >
        <Link
          to="/projects"
          className={`flex items-center gap-2 text-sm ${mutedTextClass} ${
            isLight ? 'hover:text-[#242424]' : 'hover:text-[#f2f2f2]'
          } transition-colors group`}
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>All projects</span>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </nav>

      {/* Fixed right-margin minimal Table of Contents (desktop >= 904px) */}
      <nav
        aria-label="Table of contents"
        className="hidden min-[904px]:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3"
      >
        {tocSections.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              title={sec.label}
              aria-label={sec.label}
              className="group flex items-center gap-2 py-0.5"
            >
              <span className={`text-[11px] ${mutedTextClass} opacity-0 group-hover:opacity-100 transition-opacity`}>
                {sec.label}
              </span>
              <span
                className={`block h-[2px] rounded-full transition-all ${
                  isActive
                    ? `w-5 ${isLight ? 'bg-[#242424]' : 'bg-[#f2f2f2]'}`
                    : `w-3 ${isLight ? 'bg-[#d4d4d4] group-hover:bg-[#6b6b6b]' : 'bg-[#4a4a4a] group-hover:bg-[#a8a8a8]'}`
                }`}
              />
            </a>
          );
        })}
      </nav>

      {/* Centered 680px Medium reading column */}
      <article className="max-w-[680px] mx-auto px-6 pt-10 sm:pt-14 pb-20">
        <header className={`flex flex-col pb-8 border-b ${borderClass}`}>
          <span
            className={`text-[11px] font-medium ${mutedTextClass} uppercase tracking-wider ${
              isLight ? 'bg-[#f2f2f2]' : 'bg-[#242424]'
            } px-3 py-1 rounded-full w-fit mb-5`}
          >
            {project.category}
          </span>

          <h1 className="medium-reader-title mb-3">{project.title}</h1>

          {study ? (
            <>
              <p className="medium-reader-subtitle">{study.headline}</p>
              <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 font-sans text-[15px] leading-6">
                {[
                  ['Role', study.role],
                  ['Client', study.client],
                  ...(study.timeline ? [['Timeline', study.timeline]] : []),
                  ['Stack', project.techStack.join(', ')],
                ].map(([label, value]) => (
                  <React.Fragment key={label}>
                    <dt className={mutedTextClass}>{label}</dt>
                    <dd className={primaryTextClass}>{value}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </>
          ) : (
            /* Citable summary / Medium subtitle */
            <p className="medium-reader-subtitle">
              {project.title} is {article(CATEGORY_PHRASE[project.category])} {CATEGORY_PHRASE[project.category]} built using{' '}
              {listPhrase(project.techStack)}.
            </p>
          )}

          {project.video && <CaseStudyVideo src={project.video} title={project.title} />}
        </header>

        {study ? <CaseStudyBody study={study} /> : <>
        {/* Section 1: Problem */}
        <section id="problem" {...reveal()} className="scroll-mt-20">
          <h2 className="medium-reader-h2 mb-3">1. What problem did {project.title} solve?</h2>
          <p className="medium-reader-body">{project.problem}</p>
        </section>

        {/* Section 2: How I built it */}
        <section id="built" {...reveal()} className="scroll-mt-20">
          <h2 className="medium-reader-h2 mb-4">2. How I built it</h2>
          <ul className="flex flex-col gap-5">
            {project.whatIBuilt.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-3.5 medium-reader-body">
                <span className="w-1.5 h-1.5 rounded-full bg-[#a8a8a8] mt-[13px] shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Section 3: Result */}
        <section id="result" {...reveal()} className="scroll-mt-20">
          <h2 className="medium-reader-h2 mb-5">3. What was the result?</h2>
          <blockquote className="medium-reader-quote my-6">{project.outcome}</blockquote>
        </section>
        </>}

        {/* Medium-style topic / tech stack pills */}
        <div {...reveal()} className={`flex flex-wrap gap-2 mt-12 pt-8 border-t ${borderClass}`}>
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className={`px-4 py-2 rounded-full text-[13px] transition-colors ${
                isLight
                  ? 'bg-[#f2f2f2] hover:bg-[#e6e6e6] text-[#242424]'
                  : 'bg-[#242424] hover:bg-[#2e2e2e] text-[#e6e6e6]'
              }`}
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Related Projects */}
        {related.length > 0 && (
          <section id="related" {...reveal()} className={`mt-12 pt-8 border-t ${borderClass} scroll-mt-20`}>
            <h2 className={`text-base font-semibold ${primaryTextClass} mb-4`}>
              More {CATEGORY_PLURAL[project.category]} case studies
            </h2>
            <ul className="flex flex-col gap-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/projects/${p.slug}`}
                    className={`text-base ${mutedTextClass} ${
                      isLight ? 'hover:text-[#242424]' : 'hover:text-[#f2f2f2]'
                    } transition-colors inline-flex items-center gap-1.5 group`}
                  >
                    <span>{p.title}</span>
                    <ArrowUpRight
                      className={`nudge-r w-4 h-4 ${
                        isLight ? 'text-[#999999] group-hover:text-[#242424]' : 'text-[#6b6b6b] group-hover:text-[#f2f2f2]'
                      } transition-colors`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className={`flex justify-between items-center gap-4 text-xs ${mutedTextClass} mt-14 pt-8 border-t ${borderClass}`}>
          <p>© Copyright 2025 Alyan Ali</p>
        </footer>
      </article>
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
      <div {...reveal()} className="flex items-center gap-4 mb-8">
        <h2 className="medium-reader-h2 !mt-0 whitespace-nowrap">Experience / Education</h2>
        <div className="h-px flex-grow bg-border" />
      </div>

      <ol className="relative flex flex-col gap-10 sm:gap-12">
        {/* The rail. Inset matches the marker's centre so the line runs through it. */}
        <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />

        {entries.map((entry, index) => (
          <li key={index} {...reveal()} className="relative pl-8 sm:pl-10 flex flex-col gap-4">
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
        <h2 className="medium-reader-h2 !mt-0">Technical Skills</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Previous skill group"
            className="p-1.5 rounded-lg bg-zinc-900 border border-border text-secondary enabled:hover:text-primary enabled:hover:border-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => goTo(active + 1)}
            disabled={active === STACK.length - 1}
            aria-label="Next skill group"
            className="p-1.5 rounded-lg bg-zinc-900 border border-border text-secondary enabled:hover:text-primary enabled:hover:border-zinc-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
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
                    <span className="text-xs sm:text-sm lg:text-base font-medium text-zinc-300 group-hover/tool:text-primary transition-colors whitespace-nowrap">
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
 * Project card: the animated cover (see ProjectCover.tsx) is the whole card.
 *
 * Rendered as a real <Link> (an <a href>) rather than a button with a click
 * handler — crawlers and AI bots follow hrefs, so this is what makes the case
 * study pages discoverable rather than orphaned.
 */
const CompactProjectCard: React.FC<{ project: Project; step?: number }> = ({ project, step = 0 }) => (
  <div {...reveal(step)}>
    <Link
      to={`/projects/${project.slug}`}
      className="project-card group relative block rounded-2xl overflow-hidden border border-border hover:border-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <ProjectCover slug={project.slug} title={project.title} />
      {/* Always visible (touch screens have no hover); fills in on hover. */}
      <span className="card-cta absolute bottom-3 left-[7.5%] inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#c9cacd] backdrop-blur-sm">
        View case study
        <ArrowUpRight aria-hidden="true" className="nudge-r w-3 h-3" />
      </span>
    </Link>
  </div>
);

const HOME_PROJECT_TITLES = [
  "RevOps Agent Organization",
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
          className="w-full bg-primary text-background font-semibold text-sm sm:text-base py-3.5 rounded-lg hover:opacity-90 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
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

/**
 * Scroll reveal for every element marked `data-reveal` inside the page.
 * Elements already on screen are marked shown before hiding is switched on,
 * so nothing above the fold blinks out and back in; the rest fade up as they
 * scroll into view. Also picks up elements added later (e.g. filtered cards).
 *
 * Uses a frame-throttled scroll check rather than IntersectionObserver, so a
 * browser that never delivers observer callbacks can't leave content hidden.
 */
const useScrollReveal = (rootRef: React.RefObject<HTMLDivElement | null>) => {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const pending = new Set<Element>();
    const check = () => {
      const line = window.innerHeight * 0.92;
      pending.forEach((el) => {
        if (el.getBoundingClientRect().top < line) {
          el.setAttribute('data-in', '');
          pending.delete(el);
        }
      });
    };
    const track = (el: Element) => {
      if (!el.hasAttribute('data-in')) pending.add(el);
    };

    root.querySelectorAll('[data-reveal]').forEach(track);
    check();
    document.documentElement.classList.add('reveal-ready');

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        check();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const mo = new MutationObserver((records) => {
      for (const rec of records) {
        rec.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches('[data-reveal]')) track(n);
          n.querySelectorAll('[data-reveal]').forEach(track);
        });
      }
      check();
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      mo.disconnect();
    };
  }, [pathname, rootRef]);
};

/** Staggered reveal: `{...reveal(1)}` delays the fade by one step. */
const reveal = (step = 0): Record<string, unknown> => ({
  'data-reveal': '',
  style: { ['--d' as string]: `${step * 80}ms` }
});

/** Shared page shell. Every route renders inside this. */
const Layout: React.FC<{ children: React.ReactNode; showToggle?: boolean }> = ({ children, showToggle = true }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  useScrollReveal(rootRef);
  return (
  <div ref={rootRef} className="min-h-screen bg-background text-primary selection:bg-zinc-800 selection:text-primary font-sans overflow-x-hidden">
    {showToggle && (
      <div className="fixed top-3 right-3 sm:top-4 sm:right-5 z-50">
        <ThemeToggle className="bg-background/90 backdrop-blur-sm" />
      </div>
    )}
    {children}
  </div>
  );
};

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
    <Layout showToggle={false}>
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
  // contains a link to every case study, so crawlers can reach all 13 from
  // here rather than only the projects in one preselected tab.
  const [filter, setFilter] = useState<Filter>('All');

  const visibleProjects =
    filter === 'All' ? PROJECTS : PROJECTS.filter((project) => project.category === filter);

  return (
    <Layout>
      <div className="max-w-[850px] mx-auto px-4 sm:px-6 py-12 md:py-20 flex flex-col gap-8 sm:gap-10">
        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors w-fit group p-2 -ml-2"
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
          {(['All', 'Business Automation', 'AI System'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              aria-pressed={filter === cat}
              className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 border ${
                filter === cat
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                  : 'bg-zinc-900/40 text-zinc-400 border-border/60 hover:text-primary hover:border-zinc-700'
              }`}
            >
              {cat === 'All' ? cat : CATEGORY_PLURAL[cat]}
            </button>
          ))}
        </div>

        {/* Same grid and same card component as the home page, so cards are
            identical in size and layout across both views. */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleProjects.map((project, i) => (
            <CompactProjectCard key={project.slug} project={project} step={i % 2} />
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
        className="flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors group p-2 -ml-2"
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
      <div className="medium-reader !bg-transparent !min-h-0 max-w-[850px] mx-auto px-4 sm:px-6 py-8 sm:py-20 flex flex-col gap-14 sm:gap-18">
        {/* Header Section */}
        <header className="flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
              <div className="flex flex-col gap-1">
                <h1 className="medium-reader-title enter">Alyan Ali</h1>
                <p className="medium-reader-subtitle enter" style={{ ['--d' as string]: '80ms' }}>AI Engineer</p>
                <div className="enter flex items-center justify-center sm:justify-start gap-1.5 text-sm text-secondary mt-1" style={{ ['--d' as string]: '160ms' }}>
                  <MapPin className="w-4 h-4" />
                  <span>Karachi, Pakistan</span>
                </div>
                <div className="enter flex items-center justify-center sm:justify-start gap-2 mt-2" style={{ ['--d' as string]: '220ms' }}>
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] sm:text-xs text-green-500 font-medium bg-green-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Available for work
                  </span>
                </div>
              </div>
            </div>

            <div className="enter flex flex-row md:flex-col justify-center gap-3 shrink-0" style={{ ['--d' as string]: '280ms' }}>
              <button
                onClick={scrollToContact}
                className="flex flex-1 md:flex-none items-center justify-center md:justify-start gap-2 text-sm text-secondary hover:text-primary transition-colors group p-2 bg-zinc-900 md:bg-transparent border border-border md:border-none rounded-lg"
              >
                <ArrowUpRight className="nudge-r w-4 h-4" />
                <span>Contact Me</span>
              </button>
              <a
                href="/alyan_ali_resume.pdf"
                download="alyan_ali_resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-1 md:flex-none items-center justify-center md:justify-start gap-2 text-sm text-secondary hover:text-primary transition-colors p-2 bg-zinc-900 md:bg-transparent border border-border md:border-none rounded-lg"
              >
                <Download className="nudge-d w-4 h-4" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          <div className="enter flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm border-t border-border pt-6" style={{ ['--d' as string]: '340ms' }}>
            <a
              href="mailto:alyankhi124@gmail.com"
              className="flex items-center gap-2 text-secondary hover:text-primary transition-colors p-1"
            >
              <Copy className="w-4 h-4" />
              <span className="truncate max-w-[200px] sm:max-w-none">alyankhi124@gmail.com</span>
            </a>
            <div className="flex items-center gap-6 sm:gap-4">
              <a
                href={SOCIAL_PROFILES[0]}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-secondary hover:text-primary transition-colors p-1"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
              <a
                href={SOCIAL_PROFILES[1]}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-secondary hover:text-primary transition-colors p-1"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            </div>
          </div>
        </header>

        {/* About Me */}
        <section {...reveal()}>
          <h2 className="medium-reader-h2 !mt-0 mb-4">About me</h2>
          <div className="space-y-5">
            <p className="medium-reader-body">
              Hi, I'm Alyan Ali. I build practical AI systems and automations that help businesses save time, improve
              operations, and scale efficiently.
            </p>
            <p className="medium-reader-body">
              My approach is simple: I first understand the problem, gather the requirements, and then identify where AI
              and automation can actually add value.
            </p>
          </div>
        </section>

        {/* Projects */}
        {PROJECTS.length > 0 && (
          <section>
            <div {...reveal()} className="flex items-center justify-between mb-4">
              <h2 className="medium-reader-h2 !mt-0">My Recent Work</h2>
              <Link
                to="/projects"
                className="group text-sm text-secondary hover:text-primary flex items-center gap-1 transition-colors p-1"
              >
                View all <ArrowUpRight className="nudge-r w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {homeProjects.map((project, i) => (
                <CompactProjectCard key={project.slug} project={project} step={i % 2} />
              ))}
            </div>
          </section>
        )}

        {/* Experience / Education */}
        <Timeline />

        {/* Stack */}
        {STACK.length > 0 && (
          <section {...reveal()}>
            <StackSlider />
          </section>
        )}

        {/* Let's Talk */}
        <section id="lets-talk" className="scroll-mt-12 sm:scroll-mt-20">
          <h2 {...reveal()} className="medium-reader-h2 !mt-0 mb-8">Let's talk</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
            <div {...reveal(1)} className="space-y-6 sm:space-y-8">
              <div>
                <span className="text-xs text-tertiary block mb-1 uppercase tracking-wider">Local Time</span>
                <p className="text-lg sm:text-xl font-medium text-primary">{currentTime}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-6">
                <div>
                  <span className="text-xs text-tertiary block mb-1 uppercase tracking-wider">Email</span>
                  <a
                    href="mailto:alyankhi124@gmail.com"
                    className="text-sm sm:text-base text-secondary hover:text-primary flex items-center gap-2 transition-colors break-all"
                  >
                    <Copy className="w-4 h-4 shrink-0" /> alyankhi124@gmail.com
                  </a>
                </div>

                <div>
                  <span className="text-xs text-tertiary block mb-1 uppercase tracking-wider">Phone</span>
                  <a
                    href="tel:03178384793"
                    className="text-sm sm:text-base text-secondary hover:text-primary flex items-center gap-2 transition-colors"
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
                    className="flex items-center gap-2 text-sm sm:text-base text-secondary hover:text-primary transition-colors"
                  >
                    <Linkedin className="w-4 h-4 shrink-0" /> LinkedIn
                  </a>
                  <a
                    href={SOCIAL_PROFILES[1]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm sm:text-base text-secondary hover:text-primary transition-colors"
                  >
                    <Github className="w-4 h-4 shrink-0" /> GitHub
                  </a>
                </div>
              </div>
            </div>

            <div {...reveal(2)}>
              <ContactForm />
            </div>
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
    <ThemeProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<CaseStudyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
