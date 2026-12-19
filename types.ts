import { LucideIcon } from "lucide-react";

export interface Project {
  title: string;
  /**
   * URL segment for this project's case study page (/projects/<slug>).
   * Hardcoded, never derived from the title at runtime — editing a title must
   * not silently change a URL that is already indexed and linked.
   */
  slug: string;
  /**
   * Optional walkthrough video, as a path without extension under /public
   * (e.g. "/videos/my-project"). Expects <path>.webm, <path>.mp4 and a
   * <path>.jpg poster frame alongside each other.
   */
  video?: string;
  category: 'Business Automation' | 'AI System';
  link: string;
  problem: string;
  whatIBuilt: string[];
  outcome: string;
  techStack: string[];
}

/** One key decision in a case study: what I chose and why, then what it cost. */
export interface CaseStudyDecision {
  title: string;
  body: string[];
  tradeoff: string;
}

/** A titled block of paragraphs, e.g. one build phase. */
export interface CaseStudyPart {
  title?: string;
  body: string[];
}

/**
 * Long-form case study, keyed by project slug in caseStudies.ts.
 * Follows: problem -> goal -> how I built it -> key decisions (with
 * trade-offs) -> what broke / what I learned -> results -> what's next.
 * Every string array is a list of paragraphs.
 */
export interface CaseStudy {
  /** The hook under the project title, naming the hard part. */
  headline: string;
  role: string;
  client: string;
  timeline?: string;
  problem: string[];
  goal: string[];
  build: CaseStudyPart[];
  decisions: CaseStudyDecision[];
  lesson: { heading: string; body: string[]; takeaway?: string };
  results: string[];
  next: string[];
}

export interface Experience {
  company: string;
  role: string;
  location: string;
  period: string;
  description: string[];
}

export interface Education {
  institution: string;
  degree: string;
  location: string;
  period: string;
  description: string;
}

export interface Certification {
  name: string;
  organization: string;
  year: string;
  link: string;
}

/**
 * A single tool rendered as a chip inside a skill group.
 * Prefer `brand` (an official mark from utils/brandIcons); fall back to a
 * lucide `icon` for tools with no published brand SVG.
 */
export interface StackTool {
  name: string;
  /** Key into the BRAND map in utils/brandIcons.ts */
  brand?: string;
  icon?: LucideIcon;
  iconColor?: string;
}

/** One slide of the skills slider: a named group holding a row of tool chips. */
export interface StackGroup {
  name: string;
  description: string;
  tools: StackTool[];
}

export interface Award {
  name: string;
  organization: string;
  year: string;
}

export interface Recommendation {
  name: string;
  role: string;
  quote: string;
}

export interface Article {
  title: string;
  meta: string;
  description: string;
  imageUrl: string;
  link: string;
}
