import {
  Bot,
  Terminal,
  Globe,
  PhoneCall,
  Mic,
  AudioLines,
  Users,
  Theater,
  Boxes,
  Gauge,
  MessageCircle,
  MessageSquare
} from 'lucide-react';
import { Project, Experience, Education, Certification, StackGroup, Award, Recommendation, Article } from './types';

export const PROJECTS: Project[] = [
  {
    title: "RevOps Agent Organization",
    slug: "revops-agent-organization",
    category: "AI System",
    link: "#",
    problem: "A self-storage business with four sites had its payments, move-ins, calls, ads, and documents spread across different platforms. The team spent around 20 hours a week collecting reports and still missed customer opportunities.",
    whatIBuilt: [
      "A private Business Brain built on the LLM wiki approach, updated daily",
      "An agent organization with a CRO agent leading Communication, Analytics, and RevOps agents",
      "Custom MCP tools with scoped tool profiles, retries, and human approval",
      "Production deployment on a private VPS with auto-restarts and full tracing"
    ],
    outcome: "Replaced around 20 hours of weekly manual reporting with one plain-language weekly insights report, and now reviews and scores around 70 customer calls, texts, and emails every week.",
    techStack: ["Paperclip", "MCP", "LLM Wiki", "Private VPS", "Observability"]
  },
  {
    title: "Job Scraping System",
    slug: "linkedin-job-scraping-system",
    category: "Business Automation",
    link: "#",
    problem: "The client was manually searching jobs on LinkedIn, checking if they matched their skills, writing cover letters, and managing everything in spreadsheets. The process was slow and repetitive.",
    whatIBuilt: [
      "Automated LinkedIn job scraping using RSS feeds",
      "AI-based filtering and scoring for relevant job opportunities",
      "Auto-generated personalized cover letters for high-match jobs",
      "Stored jobs, scores, and cover letters inside Google Sheets",
      "Weekly email summaries with top-rated opportunities"
    ],
    outcome: "Reduced the time spent on job hunting by showing only relevant opportunities. Improved application quality with personalized cover letters and automated tracking.",
    techStack: ["n8n", "OpenAI", "Google Sheets", "Gmail", "RSS Feed"]
  },
  {
    title: "Auto Posting System",
    slug: "ai-social-media-auto-posting",
    category: "Business Automation",
    link: "#",
    problem: "Writing and posting content manually across LinkedIn, X, and Facebook was taking too much time and making consistency difficult.",
    whatIBuilt: [
      "AI-powered content generation based on user topics and prompts",
      "Platform-specific posts for LinkedIn, X, and Facebook",
      "Review and approval flow before publishing",
      "One-click publishing across all platforms",
      "Trend research section for creating timely content"
    ],
    outcome: "Saved hours of manual content work and helped maintain consistent posting across platforms with minimal effort.",
    techStack: ["n8n", "React", "OpenAI"]
  },
  {
    title: "Lead Qualifier Outbound Agent",
    slug: "outbound-lead-qualifier-voice-agent",
    category: "Business Automation",
    link: "#",
    problem: "The insurance agency manually called every lead, qualified them by hand, and updated CRM records manually, which caused delays and missed opportunities.",
    whatIBuilt: [
      "Automated outbound calling flow triggered after form submissions",
      "AI voice agent that qualifies leads in real time",
      "Automatic CRM logging and deal creation in HubSpot",
      "Follow-up calling sequence for unanswered leads"
    ],
    outcome: "Helped the agency respond to leads instantly, reduce manual work, and avoid missing potential customers.",
    techStack: ["VAPI", "n8n", "HubSpot CRM"]
  },
  {
    title: "HR Sales Recruitment Agent",
    slug: "hr-recruitment-chat-agent",
    category: "Business Automation",
    link: "#",
    problem: "The business was running job ads but had no proper system to engage, qualify, or schedule candidates after they filled out forms.",
    whatIBuilt: [
      "Conversational chat agent for Instagram and Facebook",
      "Automated candidate engagement and qualification",
      "Interview scheduling with calendar syncing",
      "Team notifications after successful scheduling",
      "Follow-ups and human handover for complex cases"
    ],
    outcome: "Improved candidate response handling and reduced manual coordination during the recruitment process.",
    techStack: ["GHL", "Manychat"]
  },
  {
    title: "Member Acquisition Automation",
    slug: "gym-member-acquisition-automation",
    category: "Business Automation",
    link: "#",
    problem: "Gym leads were becoming cold because staff could not follow up quickly after users signed up for trial passes.",
    whatIBuilt: [
      "Automated pass delivery and booking emails",
      "CRM pipeline to track lead stages visually",
      "Reminder email sequence for inactive leads",
      "Automated movement between booking stages based on actions"
    ],
    outcome: "Every lead now receives a booking invite within seconds, improving response speed and increasing conversion chances.",
    techStack: ["GHL", "n8n"]
  },
  {
    title: "Logistics Operations System",
    slug: "logistics-route-optimization-system",
    video: "/videos/logistics-route-optimization-system",
    category: "AI System",
    link: "#",
    problem: "The client managed orders, driver coordination, and route planning manually through spreadsheets, leading to delays and higher fuel costs.",
    whatIBuilt: [
      "AI-powered order management system",
      "Telegram-based workflow for handling operations",
      "Automated route optimization for drivers",
      "Google Maps integration for efficient route calculation",
      "Continuous automation with minimal manual work"
    ],
    outcome: "Reduced manual operational work, improved delivery efficiency, and lowered fuel costs through optimized routing.",
    techStack: ["n8n", "Google Maps API", "OpenAI", "Telegram", "Google Sheets"]
  },
  {
    title: "Medicare Data Pipeline",
    slug: "medicare-cpt-data-pipeline",
    video: "/videos/medicare-cpt-data-pipeline",
    category: "Business Automation",
    link: "#",
    problem: "The client manually collected CPT codes from multiple government sources and managed everything in spreadsheets, which became difficult for the team to handle.",
    whatIBuilt: [
      "ETL pipeline for scraping and cleaning CPT code data",
      "Structured SQL database with role-based access",
      "Interactive dashboard with filters, search, and charts",
      "Automated schedulers for regular database updates"
    ],
    outcome: "Replaced complex spreadsheet workflows with a clean and scalable dashboard that made data management easier for the entire team.",
    techStack: ["Playwright", "Next.js", "Supabase", "n8n", "Recharts"]
  },
  {
    title: "Lead Outreaching System",
    slug: "multichannel-lead-outreach-system",
    video: "/videos/multichannel-lead-outreach-system",
    category: "AI System",
    link: "#",
    problem: "The outbound sales team struggled with scattered leads, delayed follow-ups, and poor visibility into campaign performance and lead intent.",
    whatIBuilt: [
      "Automated outreach through email, SMS, and AI voice agents",
      "Multi-touch follow-up system with intent tracking",
      "Centralized dashboard for managing campaigns and leads",
      "Automated notifications for high-intent prospects"
    ],
    outcome: "Improved lead handling efficiency by around 20% and reduced missed follow-ups across campaigns.",
    techStack: ["Supabase", "n8n", "React", "Apollo", "VAPI", "Twilio"]
  },
  {
    title: "Multi-tenant Podcast Content System",
    slug: "multi-tenant-podcast-content-platform",
    video: "/videos/multi-tenant-podcast-content-platform",
    category: "AI System",
    link: "#",
    problem: "The client managed prompts, content, and publishing workflows across different tools like Google Sheets and Notion, making everything scattered and hard to manage.",
    whatIBuilt: [
      "Centralized multi-user content management dashboard",
      "Integrations with Claude, ChatGPT, Webflow, Buzzsprout, YouTube, and Google Drive",
      "Scalable multi-tenant database architecture",
      "Built-in prompt management with 50+ starter prompts",
      "Content generation, editing, review, and publishing workflow"
    ],
    outcome: "Turned a scattered workflow into a centralized product that saved significant time and later evolved into a reusable multi-tenant platform.",
    techStack: ["React", "n8n", "Supabase", "FastAPI"]
  },
  {
    title: "Hive Mind",
    slug: "hive-mind-project-memory-agent",
    video: "/videos/hive-mind-project-memory-agent",
    category: "AI System",
    link: "#",
    problem: "Project context and important decisions were getting lost over time, causing confusion, scope mismatches, and communication issues within teams.",
    whatIBuilt: [
      "AI-powered platform for long-term project context management",
      "Role-based access system for managers and team members",
      "ChatGPT-style interface connected to graph memory",
      "Automatic relationship and knowledge tracking over time",
      "Sub-agents for risk analysis, idea generation, and decision support"
    ],
    outcome: "Helped teams retrieve project knowledge easily, track decisions clearly, and maintain better alignment across projects.",
    techStack: ["FastAPI", "Next.js", "OpenAI Agents SDK", "Zep Graph Memory"]
  },
  {
    title: "Ecommerce Virtual Voice Assistant",
    slug: "ecommerce-voice-assistant",
    category: "Business Automation",
    link: "#",
    problem: "The client needed a way to handle customer calls without relying on staff for every product and order inquiry. Customers also needed quick answers about product availability and recommendations.",
    whatIBuilt: [
      "AI voice assistant that handles inbound customer calls",
      "Checks real-time product stock through WooCommerce APIs",
      "Answers questions and provides product recommendations",
      "Handles customer objections and guides them through purchases",
      "Creates orders and notifies the team after successful purchases"
    ],
    outcome: "Automated the customer support and ordering process, allowing customers to get product help and complete purchases directly through a voice call.",
    techStack: ["ElevenLabs", "WooCommerce API", "Twilio"]
  },
  {
    title: "AI Maintenance Dispatcher",
    slug: "ai-maintenance-dispatcher",
    video: "/videos/ai-maintenance-dispatcher",
    category: "AI System",
    link: "#",
    problem: "Property managers were manually handling maintenance requests, deciding priorities, assigning vendors, and following up. This made it easy for important issues to get delayed or missed.",
    whatIBuilt: [
      "Automated tenant ticket submission and issue classification",
      "AI workflow to prioritize requests and assign the right vendors",
      "Human approval steps for emergencies and vendor decisions",
      "Automated vendor follow-ups and ticket status updates",
      "Built a backend with 25+ API routes and full agent observability"
    ],
    outcome: "Reduced manual maintenance coordination and gave property managers better control over urgent issues, vendor communication, and ticket progress.",
    techStack: ["LangGraph", "LangSmith", "Inngest", "PostgreSQL", "OpenAI APIs", "FastAPI", "Next.js"]
  }
];

export const EXPERIENCE: Experience[] = [
  {
    company: "Barq Digital",
    role: "Automation Developer",
    location: "Karachi, Pakistan",
    period: "Aug 2025 – Present",
    description: [
      "Build agentic AI systems across customer support, marketing, and lead operations.",
      "Build ETL pipelines to process and structure healthcare data using Python automation.",
      "Implemented RAG-based systems to enable contextual responses for business use cases.",
      "Designed data pipelines and dashboards to enable better decision-making."
    ]
  }
];

export const EDUCATION: Education[] = [
  {
    institution: "Dawood University of Engineering and Technology",
    degree: "Bachelor of Science in Computer Science",
    location: "Karachi",
    period: "Oct 2022 – 2026",
    description: "Gained hands-on experience with Object-Oriented Programming, Data Structures, and Algorithms through academic projects and problem-solving."
  },
  {
    institution: "Govt College Formen",
    degree: "Pre Engineering",
    location: "Karachi",
    period: "Aug 2020 – May 2022",
    description: "Grade A-1"
  }
];

export const CERTIFICATIONS: Certification[] = [
  {
    name: "Cloud applied Agentic AI Initiative",
    organization: "Governor IT",
    year: "2024",
    link: "#"
  },
  {
    name: "AI Automation Internship",
    organization: "Barq Digital",
    year: "2025",
    link: "#"
  }
];

export const STACK: StackGroup[] = [
  {
    name: "Automation",
    description: "Workflow orchestration and no-code platforms",
    tools: [
      { name: "n8n", brand: "n8n" },
      { name: "Make.com", brand: "make" },
      { name: "Zapier", brand: "zapier" },
      { name: "GoHighLevel", icon: Users, iconColor: "text-amber-400" },
      { name: "Airtable", brand: "airtable" },
      { name: "HubSpot CRM", brand: "hubspot" },
      { name: "ManyChat", icon: MessageCircle, iconColor: "text-sky-400" }
    ]
  },
  {
    name: "AI Agents",
    description: "Agentic systems, RAG and prompt design",
    tools: [
      { name: "Claude Code", brand: "claude" },
      { name: "LangChain", brand: "langchain" },
      { name: "LangGraph", brand: "langgraph" },
      { name: "MCP", brand: "modelcontextprotocol" },
      { name: "LangSmith", icon: Gauge, iconColor: "text-sky-400" },
      { name: "OpenAI Agents SDK", icon: Bot, iconColor: "text-emerald-400" },
      { name: "Prompt Engineering", icon: Terminal, iconColor: "text-zinc-300" }
    ]
  },
  {
    name: "Development",
    description: "Full-stack application engineering",
    tools: [
      { name: "Next.js", brand: "nextdotjs" },
      { name: "React", brand: "react" },
      { name: "FastAPI", brand: "fastapi" },
      { name: "Python", brand: "python" },
      { name: "Docker", brand: "docker" },
      { name: "Git", brand: "git" },
      { name: "GitHub", brand: "github" }
    ]
  },
  {
    name: "Databases",
    description: "Relational, document, graph and vector storage",
    tools: [
      { name: "PostgreSQL", brand: "postgresql" },
      { name: "MongoDB", brand: "mongodb" },
      { name: "Neo4j", brand: "neo4j" },
      { name: "Supabase", brand: "supabase" },
      { name: "VectorDB", icon: Boxes, iconColor: "text-fuchsia-400" }
    ]
  },
  {
    name: "Scraping",
    description: "Data extraction and browser automation",
    tools: [
      { name: "Selenium", brand: "selenium" },
      { name: "Python", brand: "python" },
      { name: "Playwright", icon: Theater, iconColor: "text-emerald-400" },
      { name: "Apify", icon: Globe, iconColor: "text-blue-400" }
    ]
  },
  {
    name: "Voice Agents",
    description: "Real-time conversational voice systems",
    tools: [
      { name: "VAPI", icon: PhoneCall, iconColor: "text-emerald-400" },
      { name: "Retell", icon: Mic, iconColor: "text-purple-400" },
      { name: "Voiceflow", icon: AudioLines, iconColor: "text-sky-400" },
      { name: "ElevenLabs", brand: "elevenlabs" },
      { name: "Twilio", icon: MessageSquare, iconColor: "text-red-400" }
    ]
  }
];

export const AWARDS: Award[] = [];
export const RECOMMENDATIONS: Recommendation[] = [];
export const ARTICLES: Article[] = [];