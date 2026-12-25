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
    'I am a computer science student at SIT Tumkur building systems that hold up under real-world constraints — from multi-tenant platforms and automated CI/CD pipelines to local-first desktop utilities and developer tools.',
  polaroidCaption: 'Karnataka, 2026',
  whatIBuildHeading: 'What I build',
  whatIBuildBody:
    'Multi-tenant web platforms, desktop tools, and developer CLIs designed with clear module boundaries, predictable state, and automated checks from commit to deployment.',
  whereIFocusHeading: 'Where I focus',
  whereIFocusBody:
    'System architecture, CI/CD automation (GitHub Actions), multi-tenant scaling, and performance engineering that keeps software reliable as usage and complexity grow.',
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
    repoLink: 'https://github.com/snehil-pandey/smart-parking-occupancy-system',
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
    id: 'dormex-sit',
    name: 'DORMEX-SIT',
    tagline: 'Multi-Tenant Campus Accommodation & Governance Platform',
    problem:
      'Multi-tenant, policy-governed hostel management, priority-aware seat allocation, transactional SVG floor-plan governance, and isolated developer control plane with automated GitHub Actions CI/CD, security, and docs pipelines.',
    built: [
      'Three isolated web surfaces: public tenant portals (/i/:slug/*), institutional app (/app/*), and developer control plane (/dev/*)',
      'Automated CI/CD with GitHub Actions workflows for CI checks, security audits, scheduled maintenance/turns, and docs deployment',
      'Policy-governed seat allocation and transactional floor-plan rules backed by Firebase Auth and Security Rules',
    ],
    stack: ['TypeScript', 'React 19', 'Vite', 'Tailwind CSS', 'Firebase', 'GitHub Actions'],
    image: '/projects/root-analyser/preview.png',
    snapshots: [],
    link: '',
    repoLink: 'https://github.com/snehil-pandey/DORMEX-SIT',
    projectUrl: 'https://dormex-sit-five.vercel.app/',
    isLiveAvail: true,
    statusBadge: 'Live',
  },
  {
    id: 'md-renderer',
    name: 'Declarative MD Engine',
    tagline: 'Markdown-to-HTML Rendering API with Themes & Caching',
    problem:
      'A Markdown-to-HTML rendering API with themes, caching, and security — converting raw markdown into themed reading layouts with KaTeX, Mermaid, and custom typographic schemas.',
    built: [
      'Custom JSON-driven theme engine (poem, story, scientific-doc, ancient-script)',
      'Unified server-side and client-side AST pipeline supporting GFM and mathematical syntax',
      'Dynamic layout generation with caching and sanitization',
      'Integrated diagram compiler for automated Mermaid flowchart & sequence generation',
    ],
    stack: ['JavaScript', 'Node.js', 'Express', 'Markdown-it', 'Highlight.js', 'KaTeX'],
    image: '/projects/hisab-pro/invoice_designer.gif',
    snapshots: [
      '/projects/hisab-pro/invoice_designer.gif',
      '/projects/hisab-pro/main.png',
      '/projects/hisab-pro/checkout_invoice.gif',
    ],
    link: '/docs/md-renderer-doc.md',
    repoLink: 'https://github.com/snehil-pandey/md-renderer',
    projectUrl: 'https://md-renderer-nine.vercel.app',
    isLiveAvail: true,
  },
  {
    id: 'movenlink',
    name: 'movenlink',
    tagline: 'Move Windows Apps Across Drives Using Symbolic Links',
    problem:
      'CLI developer utility to move installed apps across drives on Windows using symbolic links — keeping paths intact with no broken shortcuts or reinstalling.',
    built: [
      'Safe Robocopy-backed transfer with directory junction/symlink creation',
      'Path preservation for portable apps and low-disk Windows setups',
    ],
    stack: ['Python', 'Windows CLI', 'Robocopy', 'Symlinks'],
    image: '/projects/hisab-pro/main.png',
    snapshots: [],
    link: '',
    repoLink: 'https://github.com/snehil-pandey/movenlink',
    isLiveAvail: false,
    statusBadge: 'Open Source',
  },
  {
    id: 'banker-lab',
    name: 'banker-lab',
    tagline: "Interactive OS Deadlock & Banker's Algorithm Lab",
    problem:
      'Interactive operating systems laboratory for visualizing safe sequences, resource requests, deadlock detection, and recovery step by step in the browser.',
    built: [
      'Step-by-step Banker’s Algorithm execution and safety checks',
      'Interactive resource request simulation and deadlock recovery visualization',
    ],
    stack: ['HTML', 'JavaScript', 'Operating Systems'],
    image: '/projects/root-analyser/preview.png',
    snapshots: [],
    link: '',
    repoLink: 'https://github.com/snehil-pandey/banker-lab',
    projectUrl: 'https://snehil-pandey.github.io/banker-lab/',
    isLiveAvail: true,
    statusBadge: 'Live',
  },
  {
    id: 'clean-n-adapt',
    name: 'clean-n-adapt',
    tagline: 'Windows Cleanup, App Inventory & Maintenance CLI',
    problem:
      'Windows cleanup, app inventory, uninstall helper, and maintenance CLI built with Python, Rich, and SQLite for fast terminal-first system upkeep.',
    built: [
      'Terminal UI built with Rich for inventory inspection and safe cleanup workflows',
      'Local SQLite state tracking for maintenance history and system utilities',
    ],
    stack: ['Python', 'C++', 'Rich', 'SQLite', 'CLI'],
    image: '/projects/hisab-pro/main.png',
    snapshots: [],
    link: '',
    repoLink: 'https://github.com/snehil-pandey/clean-n-adapt',
    isLiveAvail: false,
    statusBadge: 'Open Source',
  },
  {
    id: 'lucent',
    name: 'Lucent',
    tagline: 'Always-on-Top Multi-Format Overlay Companion for Windows',
    problem:
      'A transparent, always-on-top multi-format overlay companion for Windows supporting PDFs, images, notes, web pages, and docs during focused work.',
    built: [
      'Frameless, translucent overlay windowing for multitasking workflows',
      'Multi-format viewer supporting PDFs, images, notes, and web references',
    ],
    stack: ['Python', 'Windows Desktop'],
    image: '/projects/hisab-pro/main.png',
    snapshots: [],
    link: '',
    repoLink: 'https://github.com/snehil-pandey/Lucent',
    isLiveAvail: false,
    statusBadge: 'Open Source',
  },
  {
    id: 'ava-site',
    name: 'Team Avalanche Website',
    tagline: 'Official Website for Team Avalanche, SIT Tumkur',
    problem:
      'Official web presence for Team Avalanche at Siddaganga Institute of Technology (SIT), Tumkur — built with TypeScript and deployed on Vercel.',
    built: [
      'Responsive team showcase and event presence deployed on Vercel',
      'Clean TypeScript frontend maintained as a private institutional repository',
    ],
    stack: ['TypeScript', 'React', 'Vercel'],
    image: '/projects/root-analyser/preview.png',
    snapshots: [],
    link: '',
    projectUrl: 'https://teamavalanche.site',
    isLiveAvail: true,
    statusBadge: 'Live',
  },
  {
    id: 'terminal',
    name: 'Web Terminal',
    tagline: 'Interactive Web-Based Terminal',
    problem:
      'A lightweight interactive web-based terminal built with JavaScript and deployed on GitHub Pages.',
    built: [
      'Browser-native command execution experience with zero backend dependency',
      'Static GitHub Pages deployment for instant access',
    ],
    stack: ['JavaScript', 'HTML/CSS', 'GitHub Pages'],
    image: '/projects/root-analyser/preview.png',
    snapshots: [],
    link: '',
    repoLink: 'https://github.com/snehil-pandey/Terminal',
    projectUrl: 'https://snehil-pandey.github.io/Terminal/',
    isLiveAvail: true,
    statusBadge: 'Live',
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
  subheading: 'Architecture, automation, and clarity over hype.',
  items: [
    {
      number: '01',
      title: 'Architecture & isolation first',
      description:
        'Clear boundaries — isolated portals, explicit domain rules, and predictable data contracts — make systems safe to scale and straightforward to debug.',
    },
    {
      number: '02',
      title: 'Automate the delivery loop',
      description:
        'Checks, security scans, docs builds, and deployments belong in CI/CD pipelines so every change is verified reproducibly before it reaches users.',
    },
    {
      number: '03',
      title: 'Built for real constraints',
      description:
        'Whether designing for multi-tenant scale, flaky networks, or everyday hardware, performance and resilience are treated as core design decisions.',
    },
  ],
};

export const SKILLS_CONTENT = {
  eyebrow: 'Capabilities',
  heading: 'Technical Capabilities.',
  subheading:
    'System architecture, CI/CD automation, full-stack delivery, and practical performance engineering.',
  clusters: [
    {
      number: '01',
      title: 'Architecture & Scaling',
      description:
        'Multi-tenant isolation, role-based access governance, clean module boundaries, and scalable data flows from prototype to production.',
      tools: ['Multi-Tenant Design', 'RBAC & Security Rules', 'Domain Modeling', 'REST APIs'],
    },
    {
      number: '02',
      title: 'CI/CD & DevOps Workflow',
      description:
        'Automated build, lint, security, scheduled maintenance, and docs-deployment pipelines using GitHub Actions, Vercel, and GitHub Pages.',
      tools: ['GitHub Actions', 'CI/CD Pipelines', 'Vercel', 'GitHub Pages', 'Linux / Bash'],
    },
    {
      number: '03',
      title: 'Frontend & Cross-Platform',
      description:
        'Responsive web apps, interactive algorithm visualizers, desktop overlays, and mobile clients with crisp typography and smooth state.',
      tools: ['TypeScript', 'React', 'Vite', 'Tailwind CSS', 'Flutter', 'Dart'],
    },
    {
      number: '04',
      title: 'Backend, Data & CLI Tooling',
      description:
        'Persistent databases, local-first engines, Python automation utilities, and developer-friendly terminal tools.',
      tools: ['Python', 'Node.js', 'FastAPI', 'Firebase', 'SQLite', 'C++'],
    },
  ],
};

export const FOCUS_CONTENT = {
  heading: 'On My Radar.',
  subheading: "What I'm actively building, automating, and scaling right now.",
  items: [
    {
      title: 'CI/CD & GitHub Actions Automation',
      description:
        'Building reproducible multi-workflow pipelines covering CI checks, security scanning, scheduled maintenance tasks, and automated docs sites.',
      status: 'Active',
      tag: 'DevOps',
    },
    {
      title: 'Multi-Tenant Architecture & Scaling',
      description:
        'Designing strictly isolated tenant portals, idempotent provisioning flows, and policy-governed data layers as demonstrated in DORMEX-SIT.',
      status: 'Active',
      tag: 'Architecture',
    },
    {
      title: 'Developer & Systems Tooling',
      description:
        'Shipping focused CLI and desktop utilities like movenlink, clean-n-adapt, and Lucent that remove everyday OS friction.',
      status: 'Continuous',
      tag: 'Tooling',
    },
    {
      title: 'Local AI & Quantized Embeddings',
      description:
        'Exploring lightweight ONNX runtime inference and local vector search for private, on-device document assistance (Vyxen).',
      status: 'Exploring',
      tag: 'On-Device AI',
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
  linkedin: 'https://www.linkedin.com/in/panfam/',
  medium: 'https://snehil-pandey.medium.com/',
  sololearn: 'https://www.sololearn.com/en/profile/20594116',
  deviantart: 'https://www.deviantart.com/snehilpandey',
  location: 'Karnataka - 2026',
  signOff: 'End of notebook.',
};
