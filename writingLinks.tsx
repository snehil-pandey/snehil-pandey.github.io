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
  category?: string;
  actionLabel?: string;
  structure?: StructureItem[];
}

export const writingLinks: WritingLink[] = [
  {
    image: '/assets/photos/writing-cover-primary.png',
    date: 'March 2026',
    category: 'CS Notes Series',
    actionLabel: 'Read Series',
    name: 'Silicon Basics',
    description:
      'A learning-oriented collection of core computer science notes — from binary and CPU components to opcodes, compiling code to binary, and the instruction cycle.',
    link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/001_how_it_works.md',
    repoLink: 'https://github.com/snehil-pandey/silicon-basics',
    isMD: true,
    isBunch: true,
    type: 'writing',
    structure: [
      {
        name: '001_how_it_works.md',
        type: 'file',
        link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/001_how_it_works.md',
      },
      {
        name: '002_binary.md',
        type: 'file',
        link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/002_binary.md',
      },
      {
        name: '003_core_components_CPU.md',
        type: 'file',
        link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/003_core_components_CPU.md',
      },
      {
        name: '004_opcode_operands.md',
        type: 'file',
        link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/004_opcode_operands.md',
      },
      {
        name: '005_code_to_bin.md',
        type: 'file',
        link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/005_code_to_bin.md',
      },
      {
        name: '006_instruction_cycle.md',
        type: 'file',
        link: 'https://raw.githubusercontent.com/snehil-pandey/silicon-basics/main/006_instruction_cycle.md',
      },
    ],
  },
  {
    image: '/assets/photos/writing-cover-secondary.png',
    date: 'Medium',
    category: 'Algorithm Essay',
    actionLabel: 'Read on Medium',
    name: 'Understanding Split Factorial Calculation',
    description:
      'An explanation of fast factorial computation through powers of two, odd components, and recursive binary splitting.',
    link: 'https://snehil-pandey.medium.com/understanding-split-factorial-calculation-b374ac44a3f0',
    isMD: false,
    isBunch: false,
    type: 'writing',
  },
  {
    image: '/assets/photos/writing-cover-primary.png',
    date: 'Ongoing',
    category: 'Web Stories',
    actionLabel: 'Visit Literary Room',
    name: 'The Literary Room',
    description:
      'My personal independent literary publication — featuring How Do We Even Think? (standalone) and Dreamy Destiny (5-chapter workplace slice-of-life serial).',
    link: 'https://snehil-pandey.github.io/web-stories/',
    repoLink: 'https://github.com/snehil-pandey/web-stories',
    isMD: false,
    isBunch: false,
    type: 'writing',
  },
  {
    image: '/assets/photos/writing-cover-secondary.png',
    date: 'Standalone',
    category: 'Short Story',
    actionLabel: 'Read Story',
    name: 'How Do We Even Think?',
    description:
      'A standalone mysterious tale written under Still Muse and published in The Literary Room.',
    link: 'https://snehil-pandey.github.io/web-stories/how-do-we-even-think/',
    repoLink: 'https://github.com/snehil-pandey/web-stories',
    isMD: false,
    isBunch: false,
    type: 'writing',
  },
  {
    image: '/assets/photos/writing-cover-primary.png',
    date: 'April 2023',
    category: 'Short Story',
    actionLabel: 'Read Story',
    name: 'The Null',
    description:
      'A short creative story imagining the birth of null.',
    link: 'https://snehil-pandey.github.io/the-null/',
    repoLink: 'https://github.com/snehil-pandey/the-null',
    isMD: false,
    isBunch: false,
    type: 'writing',
  },
];
