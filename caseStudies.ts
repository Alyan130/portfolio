import { CaseStudy } from './types';

/**
 * Long-form case studies for the AI System projects, keyed by project slug.
 * Projects without an entry here keep the short problem / built / result page.
 */
export const CASE_STUDIES: Record<string, CaseStudy> = {
  'revops-agent-organization': {
    headline: 'Why I chose an LLM wiki over RAG to run a 4-site business with AI agents',
    role: 'Solo Agentic AI Engineer',
    client: 'A self-storage business with 4 sites (name kept private)',
    timeline: '2 months, live and running today',
    problem: [
      'My client runs four self-storage sites in different locations. Each site generates its own business data, including payments, move-ins and move-outs, customer calls and emails, ad campaigns, Google Business Profile activity, website visits, and internal documents.',
      'The problem was that all this information was spread across different platforms. There was no single place to get a clear picture of the business. It was difficult to track where customers stood, understand which marketing campaigns were working, or figure out why some locations were performing better than others.',
      'The team was spending around 20 hours every week switching between tools, collecting information, and reviewing reports. Even after all that effort, it was still difficult to get useful insights, and some customer opportunities were being missed.'
    ],
    goal: [
      'The initial goal was to create one central place where all business knowledge could live and stay updated. We called it the “Business Brain.”',
      'Once that foundation was ready, the next step was to put AI agents on top of it. The idea was to move beyond simply storing information and build a system that could actually help the team understand business performance and make better decisions.',
      'There were a few important requirements from the beginning. The client’s business data had to remain private and secure. Information needed to stay current, because outdated data could lead to poor decisions. Agents could not freely delete or overwrite business data, and important actions needed human approval. We also had to keep running costs under control, especially as the number of agents grew.'
    ],
    build: [
      {
        title: 'Phase 1: The Business Brain',
        body: [
          'The first major decision was how to store and organize business knowledge so it could stay accurate over time. I’ve worked with both vector-based and graph-based RAG systems before, but for this project I chose a different approach: the LLM Wiki concept shared by Andrej Karpathy.',
          'Instead of converting documents into embeddings and retrieving similar chunks, the LLM reads each source and organizes the information into connected Markdown pages. These pages cover the relevant people, businesses, strategies, and concepts. An index keeps track of the pages and how they relate to each other.',
          'To keep everything updated, I built a scheduled process that runs every day. It collects new information from documents, internal platforms, and Google services, then passes it to the Business Brain. For example, if a marketing SOP is uploaded again with some changes, the LLM checks the index, finds the related pages, and updates them instead of creating duplicates.',
          'Everything runs on a private VPS, without relying on an external cloud platform for the knowledge base. This keeps the client’s business data on their own infrastructure.'
        ]
      },
      {
        title: 'Phase 2: The agent organization',
        body: [
          'Once the Business Brain was working, I started building the agents that would use it. I didn’t want to build an entire agent management platform from scratch, especially with a limited timeline, so I compared three open-source platforms: Hermes, OpenClaw, and Paperclip.',
          'I chose Paperclip because it provides an organizational structure that works much like a real company. Agents can have defined roles, report to other agents, and work within a hierarchy. It also includes a database to track agent activity and an MCP gateway for connecting tools.',
          'The organization has four agents, all focused on revenue operations. At the top is a Chief Revenue Officer (CRO) agent, with three specialized agents under it. The Communication Agent reviews and scores sales and support calls, texts, and emails to find where customer conversations go wrong and where potential customers are lost. The Analytics Agent monitors search performance, website traffic, and ad campaigns to find ways to improve conversions. The RevOps Agent tracks move-ins, move-outs, payments, and occupancy across all four locations. The CRO Agent brings their findings together and turns them into recommendations for sales, support, and marketing.',
          'Each agent has its own instructions, guardrails, tools, and memory, which define its responsibilities, what it can access, and how it should handle different tasks. Agents reach business data through MCP tools that I designed myself. For example, a customer data tool lets an agent retrieve the information it needs without directly accessing the underlying database. I also added clear error messages, suggested next steps, and retry logic to these tools, so agents handle failures properly instead of guessing what to do next.',
          'The team also has a custom interface where they can see what agents are doing, review their work, give feedback, and manage business rules.'
        ]
      },
      {
        title: 'Phase 3: Production',
        body: [
          'The complete system runs continuously on the client’s VPS. I configured system services so agents restart automatically if something crashes, set up a reverse proxy, and deployed everything on the client’s own domain.',
          'The focus wasn’t just on getting the agents to work. It was also about making sure the system could run reliably in a real business environment.'
        ]
      }
    ],
    decisions: [
      {
        title: 'An LLM wiki instead of RAG',
        body: [
          'RAG is useful for finding information based on similarity, but keeping that information updated can become challenging. When a document changes, older and newer versions of the same information can exist together, which creates a risk of retrieving outdated information when the system needs the latest version.',
          'With the LLM Wiki approach, information is organized into connected pages and updated in place. This makes it easier to maintain a current source of business knowledge.'
        ],
        tradeoff:
          'Processing new information requires more LLM work. The model has to read, organize, and connect the information instead of simply generating embeddings. I considered that extra cost worthwhile, because the agents depend on accurate and up-to-date information to make business recommendations.'
      },
      {
        title: 'Paperclip instead of building from scratch',
        body: [
          'Building my own agent platform would have given me more control, but it would also have taken considerably more time. Paperclip already provided the organizational structure, activity tracking, and MCP gateway I needed. This let me focus on the actual agents and business workflows instead of spending months on infrastructure that already existed.'
        ],
        tradeoff:
          'I’m depending on a relatively young open-source project and have less control over some lower-level components. Given the timeline, getting a working agent organization into production was the more practical choice.'
      },
      {
        title: 'Scoped tools and human approval',
        body: [
          'I wanted each agent to have access only to the tools it actually needed, and important actions had to go through human approval rather than letting agents make every decision themselves. This became especially important after a mistake I made in the early version.'
        ],
        tradeoff:
          'It adds extra setup and can make some operations slower, but it gives the client more control over how agents interact with business data.'
      }
    ],
    lesson: {
      heading: 'What broke, and what I learned',
      body: [
        'In the first version, I hadn’t configured separate tool profiles for each agent, so every agent could access every available tool. Two problems appeared quickly. First, agents were receiving information about tools they didn’t need, which increased context usage, pushed up token costs, and made it harder for them to focus on their actual tasks. Second, one agent performed a write operation that was outside its assigned responsibilities.',
        'I fixed this by introducing tool profiles. Now each agent only has access to the tools relevant to its role: if an agent needs 10 tools, it only sees those 10. I also made the tools idempotent, so calling the same tool more than once doesn’t create duplicate actions or unnecessary failures. Today, every agent’s actions are traced, so I can review what happened, understand why an agent made a particular decision, and find areas to improve.'
      ],
      takeaway:
        'Giving agents more access doesn’t necessarily make them more capable. Sometimes, limiting what they can access makes them more focused and predictable.'
    },
    results: [
      'Before this system, the team was spending around 20 hours every week manually collecting information and reviewing reports across different platforms. Now they receive one automated weekly insights report written in plain language, highlighting information they can actually use.',
      'Around 70 customer calls, texts, and emails are reviewed and scored every week on a scale of 1 to 10. This helps the team see where conversations are going wrong and where potential customers are being lost.',
      'Data from all four locations is now organized in one private Business Brain, which updates daily. Four specialized agents work together on top of that information to analyze different areas of revenue operations. The biggest difference is that the team no longer spends hours switching between platforms just to understand what’s happening across the business.'
    ],
    next: [
      'One of the biggest challenges I’m still working on is managing context between agents. When agents report to each other, they need enough information to continue their work without being overwhelmed by unnecessary details. They also need to keep track of what they’ve already completed and what still needs attention.',
      'I’m continuing to improve how information moves between agents and how they manage their progress. The organization is also designed to grow, so I’m gradually adding new agents as new business requirements come up.'
    ]
  },

  'ai-maintenance-dispatcher': {
    headline: 'How I built an AI maintenance dispatcher that knows when to ask a human',
    role: 'AI Engineer',
    client: 'A property management company',
    problem: [
      'My client manages rental properties, where every maintenance request had to be handled manually by property managers. They would read each ticket, decide how urgent the issue was, find the right vendor, and follow up to check on the work.',
      'This process worked when only a few requests were coming in. But as the number of tickets grew to around 300 a month, the team started struggling to keep up. Urgent maintenance issues were sitting in the same queue as routine requests. Some were delayed, while others were missed entirely.'
    ],
    goal: [
      'The goal was to automate the routine parts of maintenance management without taking important decisions away from the property managers.',
      'Tenants needed a way to submit maintenance requests and have them automatically sorted by issue type and urgency. The system also needed to find suitable vendors, contact them, and follow up without a manager chasing every update.',
      'At the same time, anything involving payments or decisions that are hard to reverse had to stay under human control. We also needed visibility into every action the AI took, so we could understand how it reached a decision.'
    ],
    build: [
      {
        body: [
          'When a tenant submits a maintenance request, an AI workflow reads the ticket, identifies the issue, assigns a priority, and suggests a suitable vendor. If the request needs approval, it waits for a property manager to review it. Once approved, the system contacts the vendor, sends follow-ups on a schedule, and updates the ticket as the work progresses.',
          'I built the backend with FastAPI, with more than 25 API routes handling the different operations. Property managers use a Next.js dashboard to review tickets, approve decisions, and track progress. Inngest handles background tasks such as vendor follow-ups and reminders.'
        ]
      }
    ],
    decisions: [
      {
        title: 'LangGraph in code instead of n8n',
        body: [
          'I use n8n for many of my automation projects, and it works well for straightforward workflows. This project was different. A maintenance request can stay open for several days while it waits for a manager or a vendor, and the workflow needs to remember where it stopped and continue from that exact point when something changes.',
          'I chose LangGraph because it gave me more control over each step and lets workflows pause and resume safely. I also added LangSmith to trace every agent run. Whenever an agent made the wrong decision, I could open the trace, see what information it received, and understand why it chose that path. That made debugging much easier and helped me improve the system over time.'
        ],
        tradeoff:
          'It takes longer to build and means more code to maintain than an n8n workflow. For a system handling urgent repairs and financial decisions, I wanted that extra control.'
      },
      {
        title: 'Some decisions always need a human',
        body: [
          'I didn’t want the AI to make every decision on its own. Payment negotiations and decisions about the scope of a maintenance job must be reviewed by a property manager. The AI prepares the information and recommends what should happen next, and a manager approves or changes that recommendation.'
        ],
        tradeoff:
          'These requests take longer because they wait for human approval. But a mistake involving payment or the actual work being done could cost the business money and damage trust, so keeping a person involved was the better choice.'
      }
    ],
    lesson: {
      heading: 'What I changed along the way',
      body: [
        'At first, I used Redis to store the agent’s state, which is the information it needs to remember its progress and continue a workflow later. During testing, I noticed that executions were taking longer than expected.',
        'I moved persistence to PostgreSQL, and execution speed improved.'
      ],
      takeaway:
        'A tool that looks faster on paper isn’t always the best choice for your actual workflow. Measure performance in the environment where the system really runs.'
    },
    results: [
      'Routine maintenance requests now move from submission to vendor assignment in around 15 minutes, compared with up to a day before.',
      'Around 6 in 10 tickets are handled without manual work beyond the required approval steps. Every agent decision is traced in LangSmith, so managers can review what happened and understand why.',
      'Instead of spending most of their time sorting requests and chasing vendors, property managers can focus on emergencies, approvals, and the situations that actually need their attention.'
    ],
    next: [
      'One improvement I’d like to make is using past vendor performance, including response time, cost, and quality, to make better vendor recommendations.',
      'I’d also like to add automatic SMS updates so tenants can check the status of their requests without contacting the property manager, and better handling of photos attached to maintenance tickets.'
    ]
  },

  'hive-mind-project-memory-agent': {
    headline: 'Why I moved my team’s project memory from a vector database to a knowledge graph',
    role: 'Builder (internal project)',
    client: 'My own team',
    problem: [
      'My team works on several client projects at the same time. As projects progress, a lot of important context gets buried in conversations and documents. We would sometimes lose track of what had been agreed with a client, why a particular decision was made, or what had changed the previous week.',
      'This caused problems on client calls, because we didn’t always have the latest information, which led to scope mismatches. It also slowed down everyday work, as team members had to search through chats and documents just to understand what had already been discussed.'
    ],
    goal: [
      'I wanted to build something that could remember project decisions and understand how they changed over time, rather than simply storing old notes.',
      'The team needed a simple chat interface where anyone could ask questions about a project, with access separated between managers and team members.',
      'Beyond answering questions, I wanted the system to help with actual thinking: spotting potential risks, suggesting ideas, and supporting decisions using the context it had collected.'
    ],
    build: [
      {
        body: [
          'Hive Mind is a ChatGPT-style application connected to a knowledge graph that stores project information and the relationships between people, decisions, and events.',
          'Instead of treating every conversation or document as an isolated piece of information, the system connects related details across projects and keeps track of how they change over time. Managers and team members have different access levels.',
          'On top of this memory layer, I built a main agent that handles user questions. When a task needs deeper analysis, such as evaluating a project risk or exploring an idea, the main agent creates a separate sub-agent to work on that specific task.'
        ]
      }
    ],
    decisions: [
      {
        title: 'Graph memory instead of a vector database',
        body: [
          'My first version used a vector database to retrieve information based on similarity. It could find relevant information, but the information wasn’t always current. If a client changed an earlier decision, both the old and new versions stayed in the database, and a search could return the outdated one. It was also hard to see relationships between different projects.',
          'I moved to Zep graph memory because it supports temporal reasoning. It tracks how facts change over time while keeping related information connected, so the agent understands not only the current state of a project, but also how it got there.'
        ],
        tradeoff:
          'A knowledge graph is more complex to run and debug than basic vector search, and processing new information takes more work. For a system whose main job is to know what’s true right now, that trade-off was worth it.'
      },
      {
        title: 'Dynamic sub-agents instead of one big agent',
        body: [
          'An agent is basically an LLM in a loop with a limited amount of context it can work with at one time. When a single agent handles everything, that context gets crowded and it becomes harder to focus on the actual task.',
          'So I designed the main agent to create sub-agents when needed, instead of relying on a fixed list. Each sub-agent gets its own instructions and context window for a specific task, such as risk analysis or decision support, and sends its findings back to the main agent when it finishes.'
        ],
        tradeoff:
          'More agents mean more LLM calls, which increases cost and can add some waiting time. It is also harder to trace than a single-agent setup.'
      },
      {
        title: 'Dynamic tool calling',
        body: [
          'I also didn’t want to give the agent every available tool from the start. Instead, tools are loaded only when a task actually needs them. This keeps unnecessary tools out of the agent’s context and helps it focus on the work in front of it.'
        ],
        tradeoff:
          'The agent needs an extra step to decide which tools to load before it can act, but the smaller context makes each step cheaper and more accurate.'
      }
    ],
    lesson: {
      heading: 'What I learned',
      body: [
        'The biggest lesson was that “correct” information isn’t enough for a memory system. My first vector-based version always found something relevant, but relevant and current are not the same thing. Once I started thinking about memory as something that changes over time, the graph approach made much more sense.'
      ]
    },
    results: [
      'The team can now ask questions like “What did we agree with this client?” and get the current answer in seconds, instead of spending 15 to 20 minutes searching through chats and documents.',
      'Having project decisions connected in one place makes it easier to prepare for client calls and avoid working from outdated information. Hive Mind gives the team one shared place to access project knowledge and see how decisions connect across projects.'
    ],
    next: [
      'I want to make the system more proactive instead of relying on team members to ask questions. I’m now building a real-time assistant that captures important context automatically as the team works.',
      'A Slack integration is next, because that’s where much of the team’s communication already happens. I’d also like to add automatic project updates and briefs, so everyone stays informed without searching for information.'
    ]
  },

  'multi-tenant-podcast-content-platform': {
    headline: 'From a founder’s spreadsheet to a multi-tenant AI content platform that writes in the client’s voice',
    role: 'AI Engineer',
    client: 'Founder of a business consulting firm',
    problem: [
      'My client is a consulting founder who builds authority through content. This includes podcast episodes, articles, guest pages, and posts published across Webflow, Buzzsprout, LinkedIn, and YouTube.',
      'The entire process was managed in Google Sheets. It was hard to track what was being worked on, and the workflow often broke as more content needed to be produced.',
      'Most of the writing was still done by hand. Even when AI was involved, someone had to copy information between tools, give instructions, review the output, and move everything to the next stage.'
    ],
    goal: [
      'The goal was to bring the entire content workflow into one connected platform.',
      'It needed to support many types of content, not just articles or social posts. More importantly, the output had to sound like the founder. Generic AI content wouldn’t help someone build a recognizable voice or establish authority.',
      'I also wanted to keep the founder involved. Nothing should be published without being reviewed and approved first.'
    ],
    build: [
      {
        title: 'Phase 1: An internal tool',
        body: [
          'I first built the system for one client using n8n. Each content type had its own specialized agent, covering articles, podcast episodes, Buzzsprout descriptions, guest pages, and more.',
          'I also built a prompt library with more than 50 starter prompts to help users get going. Every piece of content goes through a review and approval step before it is published to its platform.'
        ]
      },
      {
        title: 'Phase 2: Multi-tenant',
        body: [
          'Once the internal version was working, we saw that other founders had the same problem. They wanted to build their presence and publish consistently, but didn’t have time to manage the whole process.',
          'So I expanded the system into a multi-tenant platform. Each founder gets their own workspace, prompts, and connected accounts, so they can manage their content without their information mixing with anyone else’s.'
        ]
      }
    ],
    decisions: [
      {
        title: 'Agents that learn the client’s voice from feedback',
        body: [
          'One of the hardest parts was making sure the content actually sounded like the client. I approached this in two ways. First, users give feedback after reviewing each piece, and the agents use that feedback to improve future drafts.',
          'Second, I created structured prompts that can be reused across content types. This keeps quality consistent instead of relying on brand-new instructions every time.'
        ],
        tradeoff:
          'This depends on users giving useful feedback, and the first few drafts may need more editing before the system gets close to the client’s style.'
      },
      {
        title: 'Human review before anything goes live',
        body: [
          'The system can generate and prepare content, but the user always has the final say on what gets published.'
        ],
        tradeoff:
          'The workflow isn’t completely hands-off. But publishing content that doesn’t match the client’s voice can damage the authority they’re trying to build, so the review step stays.'
      },
      {
        title: 'Moving from n8n to FastAPI for multi-tenant',
        body: [
          'n8n was the right starting point for the internal version. It handled events, scheduled workflows, and approval steps well, and made it easy to inspect each run.',
          'But a multi-tenant product needed more control over how the system handled many users, their connected accounts, and their data. The main challenges were supporting more users, securely managing each user’s accounts through OAuth, and keeping response times low. I moved the core application logic to FastAPI to get that control.'
        ],
        tradeoff:
          'We lost some of n8n’s convenient visual execution history, and the application now has more code to maintain.'
      }
    ],
    lesson: {
      heading: 'What was hard about going multi-tenant',
      body: [
        'OAuth was the first challenge. Each founder connects their own Webflow, Buzzsprout, YouTube, and other accounts, and the system has to act on their behalf securely while making sure one user’s credentials or data are never exposed to another.',
        'The second was managing many models and their costs. Different content tasks need different LLMs, so I had to decide which model to use for each task and keep track of the cost for each user.'
      ]
    },
    results: [
      'The founder’s content workflow moved from scattered spreadsheets and manual steps into one connected platform, and the time spent on content work dropped by around 15 hours a week.',
      'What started as an internal tool became a reusable product that other founders now use to manage their own content.'
    ],
    next: [
      'I’d like to add a cost dashboard so each user can see how much they spend on AI generation.',
      'Another improvement would be scoring each draft against the client’s writing style before it reaches review, so users can spot drafts that need more work before they read them.'
    ]
  },

  'multichannel-lead-outreach-system': {
    headline: 'An outreach system for a marketing agency that answers its own business questions',
    role: 'AI Engineer',
    client: 'A marketing agency',
    problem: [
      'A marketing agency wanted to book more meetings, but most of its sales process was still manual. The team had to find prospects, collect lead information, send outreach messages, and manage follow-ups. A large part of their time went into these repetitive tasks instead of conversations with potential customers and closing deals.',
      'Leads were spread across different places, follow-ups were sometimes late, and there was no clear way to see which campaigns were actually working.'
    ],
    goal: [
      'I wanted to build a system that could handle the full outreach process, from finding potential customers to following up and spotting interested leads.',
      'It needed to find prospects based on the agency’s criteria, understand the goal of each campaign, and write messages that matched the team’s style. It also needed to reach prospects through email, SMS, and AI voice calls.',
      'Most importantly, it couldn’t just send messages automatically. It had to track every interaction, recognize interest, notify the team, and help them understand how their campaigns were performing.'
    ],
    build: [
      {
        body: [
          'The team starts by creating a campaign and defining its goal, preferred channels, follow-up schedule, and approved copy templates. Once the campaign is set up, the system handles the rest.',
          'It finds leads through Apollo, checks whether they match the campaign criteria, prepares outreach messages, and contacts them through email, SMS using Twilio, or AI voice calls using VAPI.',
          'Every reply and sign of interest is tracked. When a lead shows strong interest, the team gets a notification or a meeting is booked, depending on the campaign setup. All lead information and campaign activity live in Supabase and show up on a React dashboard, so the team has one place to monitor the whole process.'
        ]
      }
    ],
    decisions: [
      {
        title: 'The team stays in control of the rules',
        body: [
          'I didn’t want the AI to decide on its own how the agency talks to prospects. The team defines which channels can be used, when messages are sent, and which templates the system follows. The AI handles the work inside those boundaries.'
        ],
        tradeoff:
          'Each campaign needs some setup, and results depend partly on the quality of the templates. But an agency has to protect its brand, and giving AI complete freedom to contact prospects wouldn’t be practical.'
      },
      {
        title: 'Track every stage, not just send messages',
        body: [
          'Sending outreach is only one part of the sales process. The agency also needs to know what happens after the messages go out. So I built tracking around the whole lead journey: the dashboard shows qualification rate, reply rate, and booking rate, and it tracks which messages generate interest, so the team can see what works and what needs to change.'
        ],
        tradeoff:
          'Building the tracking and reporting took almost as much effort as building the outreach itself.'
      },
      {
        title: 'Humans handle the important replies',
        body: [
          'I didn’t want the AI to handle every conversation from start to finish. When a lead shows strong interest or sends an important reply, the system passes the conversation to the team. The AI handles the repetitive follow-ups, while people focus on the conversations that can turn into real business.'
        ],
        tradeoff:
          'The team still needs to respond quickly when a lead is handed over. But when someone is genuinely interested, a timely human reply is worth more than leaving it all to automation.'
      }
    ],
    lesson: {
      heading: 'What broke, and how I fixed it',
      body: [
        'In the first version, each channel tracked its leads separately. That caused problems when someone replied on one channel but kept getting messages on another. For example, a lead could reply to an SMS while the email sequence kept sending follow-ups, because it didn’t know about that reply.',
        'VAPI call results caused a similar issue. They sometimes arrived later than other events, so a lead could say they weren’t interested on a call and still receive another email afterwards.',
        'I fixed this by giving every lead one central record with one shared status in Supabase. Every channel now updates that same record, and before any follow-up goes out, the system checks the latest status. If the person has already replied or their status has changed, the sequence stops.'
      ],
      takeaway:
        'With multichannel outreach, the hard part isn’t sending messages. It’s keeping every channel aware of what’s happening with the same lead.'
    },
    results: [
      'Lead handling efficiency improved by around 20%, and new leads now get their first contact within minutes instead of about 24 hours.',
      'The system also cuts down missed follow-ups and gives the agency a clear picture of which messages and channels actually lead to booked meetings.'
    ],
    next: [
      'I’d like to add automatic A/B testing so the system can compare outreach messages and find the ones that perform best.',
      'Another improvement would be better intent scoring using call transcripts, so the team can spot interested prospects more accurately.'
    ]
  },

  'logistics-route-optimization-system': {
    headline: 'A Telegram AI agent that plans delivery routes for a carpet cleaning business',
    role: 'AI Engineer',
    client: 'A carpet cleaning business in Poland, with pickup and delivery',
    problem: [
      'My client runs a carpet cleaning business in Poland. Drivers collect carpets from customers, take them for cleaning, and deliver them back once the work is done.',
      'All orders were managed in spreadsheets. As the number of orders grew, it became harder to keep track of everything. Some orders were lost, pickups and deliveries took longer than they should have, and drivers spent extra fuel because their routes weren’t planned well.'
    ],
    goal: [
      'The goal was to make order management easier and improve how daily delivery routes were planned.',
      'The client needed a simple way to add and update orders without losing information, and drivers needed an efficient route they could easily follow each day.',
      'I also wanted the system to keep context over time, so it could make useful suggestions based on what it had already handled.'
    ],
    build: [
      {
        body: [
          'I built an AI agent that works directly inside Telegram, where the client talks to it to manage orders. When the client sends an instruction, the agent adds or updates orders in Google Sheets, keeping everything in one place.',
          'For daily deliveries, it collects the customer addresses and uses the Google Maps API to plan an optimized route for the drivers. Once the route is ready, the agent creates a printable PDF route sheet right inside Telegram, which the client can hand to the drivers.',
          'The agent also keeps context across conversations, so it can use earlier information when handling new requests and making suggestions.'
        ]
      }
    ],
    decisions: [
      {
        title: 'Telegram instead of a new dashboard',
        body: [
          'The client already used Telegram every day on their phone, so I built the system there instead of introducing another app. They could manage orders in a familiar place without learning a new dashboard or switching between tools.'
        ],
        tradeoff:
          'Chat isn’t the best interface for reviewing all orders at once or editing many records together. For the client’s everyday workflow, the convenience of Telegram made more sense.'
      },
      {
        title: 'Keep Google Sheets as the data store',
        body: [
          'The client was already managing orders in Google Sheets, so I kept it as the main store for order information. Instead of moving everything into a new database, the agent reads and updates the existing spreadsheet directly.'
        ],
        tradeoff:
          'Google Sheets isn’t built to work like a real database. If the number of orders grows a lot, moving to a proper database will become necessary.'
      },
      {
        title: 'The AI sorts the stops, then Maps calculates the route',
        body: [
          'Drivers have to start and finish at the same fixed address, which makes route planning different from a normal trip with separate start and end points. For each delivery run, the customer addresses go to the AI first. It puts them into a sensible order for a round trip, and that order is then sent to the Google Maps API, which calculates the final route.'
        ],
        tradeoff:
          'AI-based sorting doesn’t guarantee the mathematically best route, and a dedicated route optimization engine could do better. For a daily run of around 20 stops, this approach was simpler to build and practical for the current workload.'
      }
    ],
    lesson: {
      heading: 'The hardest part',
      body: [
        'The main challenge was planning a proper round trip. Most route-planning tools expect a starting point and a different destination. In this business, drivers need to come back to the same address where they started.',
        'That meant the system had to organize all the stops while thinking about the complete journey, not just the order of individual deliveries.'
      ]
    },
    results: [
      'Orders are now managed through the Telegram agent and stored in one spreadsheet, so information no longer gets lost between tools.',
      'Daily route planning dropped from around an hour a day to a few minutes, and optimized routes cut driving distance by roughly 15%, which lowered fuel costs.',
      'Drivers get a clear, printable route sheet every day, so they know which stops to visit and in what order.'
    ],
    next: [
      'As the business grows, I’d like to bring in a dedicated route optimization API for days with many more deliveries.',
      'I’d also like to support customer time windows, such as pickups that can only happen after 5 PM, and let drivers mark completed stops directly from Telegram.'
    ]
  }
};
