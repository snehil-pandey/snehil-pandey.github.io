import { WritingLink } from '../../writingLinks';

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  problem: string;
  built: string[];
  stack: string[];
  image: string;
  snapshots: string[];
  link: string;
  repoLink?: string;
  projectUrl?: string;
  isLiveAvail?: boolean;
  statusBadge?: string;
  statusHoverText?: string;
  accentLabel?: string;
}

export const ABOUT_CONTENT = {
  heading: 'Engineering for reality.',
  intro:
    'I am a computer science student engineering software for real-world constraints. Rather than following transient trends, I focus on practical systems, ranging from offline-first local databases for small businesses to software optimization for resource-constrained hardware.',
  polaroidCaption: 'Karnataka, 2026',
  whatIBuildHeading: 'What I build',
  whatIBuildBody:
    'I craft reliable desktop & web applications that run fast, work offline, and solve immediate workflow friction for real users.',
  whereIFocusHeading: 'Where I focus',
  whereIFocusBody:
    'Low-resource optimization, clean API design, and offline local state management. I build software that feels instant on standard hardware without relying on constant cloud connectivity.',
};

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'hisab-pro',
    name: 'HisabPro',
    tagline: 'Offline-First Enterprise ERP & POS Desktop Engine',
    problem:
      'Small-to-medium retail and wholesale merchants require instantaneous point-of-sale checkout, GST-compliant invoicing, and inventory tracking without cloud reliance, subscription costs, or internet latency.',
    built: [
      'Offline-first SQLite local engine running in WAL mode with atomic local commits',
      'Authoritative 28-precision fixed Decimal financial engine for zero tax & discount rounding errors',
      'Statutory Indian GST compliance engine generating automated GSTR-1, GSTR-3B, & HSN registers',
      'Declarative JSON invoice designer with live preview and hardware thermal receipt spooling',
    ],
    stack: ['Python', 'PyQt6', 'SQLite', 'SQLAlchemy 2.0', 'FastAPI'],
    image: '/projects/hisab-pro/main.png',
    snapshots: [
      '/projects/hisab-pro/main.png',
      '/projects/hisab-pro/checkout_invoice.gif',
      '/projects/hisab-pro/inventory_management.gif',
      '/projects/hisab-pro/money_ledger.gif',
      '/projects/hisab-pro/invoice_designer.gif',
      '/projects/hisab-pro/gst_report.gif',
    ],
    link: '/docs/hisab-pro-architecture.md',
    isLiveAvail: false,
    statusBadge: 'On-demand project',
    statusHoverText: 'Public app will be available soon',
  },
  {
    id: 'park-here',
    name: 'Park Here',
    tagline: 'Smart Parking Occupancy & Routing System',
    problem:
      'Drivers in congested institutional and urban campuses circle endlessly for open slots without real-time sensor occupancy maps, space reservation, or live navigation.',
    built: [
      'Distributed IoT camera & hardware sensor occupancy detection with low-latency real-time sync',
      'Interactive live spot routing engine with geospatial maps and automatic bay reservations',
      'Cross-platform Flutter application with real-time Firebase & local offline fallback cache',
      'Automated gate ticketing with time-elapsed fare calculations and QR pass generation',
    ],
    stack: ['Flutter', 'Dart', 'Python', 'OpenCV', 'Firebase', 'FastAPI'],
    image: '/projects/park-here/hardware_sensor_setup.png',
    snapshots: [
      '/projects/park-here/hardware_sensor_setup.png',
      '/projects/park-here/occupancy_flow_2.jpg',
      '/projects/park-here/occupancy_flow_1.jpg',
      '/projects/park-here/stream_overview.jpg',
    ],
    link: '/docs/park-here-architecture.md',
    repoLink: 'https://github.com/snehil-pandey',
    isLiveAvail: false,
    statusBadge: 'Verified System',
    statusHoverText: 'Full engineering report available',
  },
  {
    id: 'root-analyser',
    name: 'Root Analyser',
    tagline: 'Interactive Numerical Methods Visualization Engine',
    problem:
      'Engineering and math students struggle to build spatial intuition about root-finding convergence rates, bracket errors, and asymptotic behavior across classic numerical algorithms.',
    built: [
      'Interactive comparison of Bisection, Regula-Falsi, Newton-Raphson, and Secant methods',
      'Dynamic function visualization with real-time iteration step-by-step plotting',
      'Adjustable numeric precision limits and divergence detection',
      'Zero external computation dependencies running entirely in-browser',
    ],
    stack: ['React', 'TypeScript', 'Recharts', 'Vite', 'TailwindCSS'],
    image: '/projects/root-analyser/preview.png',
    snapshots: [
      '/projects/root-analyser/preview.png',
      '/projects/root-analyser/snap_1.jpg',
      '/projects/root-analyser/snap_2.jpg',
    ],
    projectUrl: 'https://root-analyser.vercel.app/',
    repoLink: 'https://github.com/snehil-pandey/root-analyser',
    link: '/docs/root-analyser-doc.md',
    isLiveAvail: true,
  },
];

export const MORE_PROJECTS: ProjectItem[] = [
  {
    id: 'md-renderer',
    name: 'Declarative MD Engine',
    tagline: 'Dynamic Theme-Driven Markdown Reader Service',
    problem:
      'Technical writers and storytellers need a zero-bundle markdown rendering pipeline that converts raw text into themed, interactive reading layouts with KaTeX, Mermaid, and custom typographic schemas.',
    built: [
      'Custom JSON-driven theme engine (poem, story, scientific-doc, ancient-script)',
      'Unified server-side and client-side AST pipeline supporting GFM and mathematical syntax',
      'Dynamic layout generation with zero client overhead and hot-reload theme switching',
      'Integrated diagram compiler for automated Mermaid flowchart & sequence generation',
    ],
    stack: ['Node.js', 'Express', 'Markdown-it', 'Highlight.js', 'KaTeX'],
    image: '/projects/hisab-pro/invoice_designer.gif',
    snapshots: [
      '/projects/hisab-pro/invoice_designer.gif',
      '/projects/hisab-pro/main.png',
      '/projects/hisab-pro/checkout_invoice.gif',
    ],
    link: '/docs/md-renderer-doc.md',
    repoLink: 'https://github.com/snehil-pandey',
    isLiveAvail: false,
  },
];

export const VYXEN_FEATURE = {
  id: 'vyxen',
  eyebrow: 'Featured AI Engine',
  name: 'Vyxen',
  description:
    'Lightweight local semantic search and document assistant tuned to run smoothly on 8GB RAM laptops via INT8 ONNX quantization and memory-mapped vector indexing.',
  link: '/docs/vyxen-architecture.md',
  image: '/projects/vyxen/icon.png',
};

export function toWritingLink(project: ProjectItem): WritingLink {
  return {
    image: project.image,
    date: project.statusBadge || 'Case Study',
    name: project.name,
    description: project.tagline,
    link: project.link,
    repoLink: project.repoLink,
    projectUrl: project.projectUrl,
    isLiveAvail: project.isLiveAvail,
    type: 'project',
    isMD: true,
    isBunch: false,
  };
}

export const PRINCIPLES_CONTENT = {
  heading: 'How I Build Software.',
  subheading: 'Grounded engineering choices that prioritize speed, resilience, and real-world utility.',
  items: [
    {
      number: '01',
      title: 'Performance is part of design',
      description:
        "I care about applications running smoothly even on limited or low-cost hardware. Fast load times, low RAM footprints, and smooth frame rates aren't optional extras—they respect the user's time and device.",
    },
    {
      number: '02',
      title: 'Offline-first resilience',
      description:
        "Software shouldn't freeze when internet connection flickers. By structuring local storage and background sync engines, apps stay instant and usable regardless of connectivity.",
    },
    {
      number: '03',
      title: 'Clarity over complex abstraction',
      description:
        'Simple, readable code beats clever over-engineering every time. Clean module boundaries and predictable data flows make systems far easier to debug and extend.',
    },
    {
      number: '04',
      title: 'Solving real workflow friction',
      description:
        'I build software to solve actual day-to-day business or operational headaches, focusing on usability and reliability over adding unneeded feature volume.',
    },
  ],
};

export const SKILLS_CONTENT = {
  eyebrow: 'Capabilities',
  heading: 'Technical Capabilities.',
  subheading:
    'How I translate theoretical fundamentals into practical software, low-end hardware optimization, and offline reliability.',
  clusters: [
    {
      number: '01',
      title: 'Frontend Systems',
      description:
        'Building responsive, instant interfaces, desktop views, and component systems that remain smooth under heavy interaction.',
      tools: ['React', 'TypeScript', 'Flutter', 'Tailwind CSS', 'HTML/CSS'],
    },
    {
      number: '02',
      title: 'Backend & Local Data',
      description:
        'Designing REST APIs, offline-first local databases, and reliable schema models for zero checkout latency.',
      tools: ['FastAPI', 'Python', 'Node.js', 'SQLite', 'SQL', 'Express'],
    },
    {
      number: '03',
      title: 'Low-Resource Systems',
      description:
        'Optimizing memory footprints, local vector execution, and CPU performance for low-spec hardware and budget devices.',
      tools: ['C++', 'Python', 'ONNX Runtime', 'Performance Profiling'],
    },
    {
      number: '04',
      title: 'Engineering Workflow',
      description:
        'Maintainable architecture, clean git commits, system debugging, and thorough technical documentation.',
      tools: ['Git & GitHub', 'Linux / Bash', 'REST Architecture', 'Unit Testing'],
    },
  ],
};

export const FOCUS_CONTENT = {
  heading: 'On My Radar.',
  subheading: "What I'm currently learning, building, and exploring in the world of technology.",
  items: [
    {
      title: 'Low-Spec Hardware Benchmarking',
      description:
        'Testing application memory footprints and UI thread rendering on budget $100 POS devices and low-spec laptops.',
      status: 'Active',
      tag: 'Systems',
    },
    {
      title: 'Local AI & Quantized Embeddings',
      description:
        'Running lightweight vector search & ONNX models locally without requiring cloud GPUs or external network calls.',
      status: 'Exploring',
      tag: 'On-Device AI',
    },
    {
      title: 'Conflict-Free Offline Storage',
      description:
        'Designing resilient local SQLite database schemas with background sync for intermittent network connectivity.',
      status: 'In Progress',
      tag: 'Architecture',
    },
    {
      title: 'High-Density POS Interfaces',
      description:
        'Structuring keyboard-first, zero-click checkout interactions for high-volume retail environments.',
      status: 'Continuous',
      tag: 'UX Engineering',
    },
  ],
};

export const EDUCATION_CONTENT = {
  eyebrow: 'Academic Background',
  heading: 'Education.',
  subheading: 'Formal foundations in computer science paired with self-directed systems engineering.',
  items: [
    {
      degree: 'B.E. in Computer Science & Engineering',
      school: 'Siddaganga Institute of Technology, Tumkur, Karnataka',
      period: '2025 — Present',
      status: 'In Progress',
      courses: [
        'Data Structures & Algorithms',
        'Database Management Systems',
        'Operating Systems',
        'AI Foundations (Theory)',
        'Computer Networks',
        'Software Engineering',
      ],
    },
    {
      degree: 'Higher Secondary Education (Class XI & XII)',
      school: 'Chinmaya Vidyalaya, Bokaro Steel City, Jharkhand',
      period: '2023 — 2025',
      status: 'Completed',
      courses: ['Computer Science (Python Core)', 'Physics', 'Mathematics', 'Chemistry'],
    },
    {
      degree: 'Primary & Secondary Education (Nursery — Class X)',
      school: 'Holy Family School, Bhagalpur, Bihar',
      period: '2011 — 2023',
      status: 'Completed',
      courses: [
        'Computer Science (HTML, Java Basics, Turbo C++)',
        'Self-Taught Web Programming',
        'General Science',
        'Mathematics',
      ],
    },
  ],
};

export const FOOTER_CONTENT = {
  email: 'panfam.snehil@gmail.com',
  github: 'https://github.com/snehil-pandey',
  linkedin: 'https://linkedin.com',
  medium: 'https://medium.com',
  sololearn: 'https://www.sololearn.com',
  location: 'Karnataka - 2026',
  signOff: 'End of notebook.',
};
