export interface StructureItem {
  name: string;
  type: 'file' | 'folder';
  link?: string;
  children?: StructureItem[];
}

export interface WritingLink {
  image: string;
  date: string;
  name: string;
  description: string;
  link: string;
  repoLink?: string;
  projectUrl?: string;
  isLiveAvail?: boolean;
  type: 'writing' | 'project';
  isMD: boolean;
  isBunch?: boolean;
  structure?: StructureItem[];
}

export const writingLinks: WritingLink[] = [
  {
    image: "https://picsum.photos/seed/journal1/800/600",
    date: "April 2024",
    name: "Why I Chose SQLite for an Offline Retail ERP",
    description: "An analysis of ACID compliance, zero-configuration local persistence, and background sync strategies for Kirana shop checkout systems.",
    link: "https://raw.githubusercontent.com/facebook/react/main/README.md",
    repoLink: "https://github.com/facebook/react",
    isMD: true,
    isBunch: false,
    type: 'writing'
  },
  {
    image: "https://picsum.photos/seed/journal2/800/600",
    date: "March 2024",
    name: "Lessons Building a Local AI Assistant on 8GB RAM",
    description: "How ONNX model quantization and local vector indexing enable fast semantic document search without GPU hardware or external API calls.",
    link: "https://raw.githubusercontent.com/framer/motion/main/README.md",
    repoLink: "https://github.com/framer/motion",
    isMD: true,
    isBunch: false,
    type: 'writing'
  },
  {
    image: "https://picsum.photos/seed/journal3/800/600",
    date: "January 2024",
    name: "Designing Invoice Templates as Declarative JSON Schemas",
    description: "Building a lightweight, customizable printing engine that converts JSON specs into pixel-perfect PDF receipts on thermal printers.",
    link: "https://raw.githubusercontent.com/tailwindlabs/tailwindcss/master/README.md",
    repoLink: "https://github.com/tailwindlabs/tailwindcss",
    isMD: true,
    isBunch: false,
    type: 'writing'
  }
];
