import React from 'react';

interface EducationItem {
  degree: string;
  school: string;
  period: string;
  status: string;
  courses: string[];
}

const educationList: EducationItem[] = [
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
];

const SectionEducation: React.FC = () => {
  return (
    <section id="education" className="relative py-20 md:py-28 px-page-margin scroll-mt-20 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
        {/* Warm corner wash & stack of books at bottom-right */}
        <img
          src="/assets/stitch/washes/peach-education.webp"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute -right-10 -bottom-16 z-0 w-72 h-auto object-contain opacity-65 pointer-events-none select-none mix-blend-multiply"
        />
        <img
          src="/assets/stitch/illustrations/book-stack.svg"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute -right-4 -bottom-4 z-10 w-28 h-auto object-contain opacity-85 pointer-events-none select-none"
        />

        <header className="flex flex-col gap-2.5 relative z-10">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Academic Journey
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
            Education.
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Core computer science coursework and academic timeline.
          </p>
        </header>

        <div className="relative z-10 pl-6 sm:pl-8 border-l border-light-outline-variant flex flex-col gap-8">
          {educationList.map((edu, idx) => (
            <article
              key={idx}
              className="relative bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 md:p-7 flex flex-col gap-4 transition-colors duration-300 hover:border-light-primary"
            >
              <span
                className="absolute -left-[31px] sm:-left-[39px] top-7 w-3 h-3 rounded-full bg-light-tertiary border-2 border-light-surface"
                aria-hidden="true"
              />

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-light-outline-variant/60 pb-4">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">
                    Milestone 0{educationList.length - idx}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {edu.degree}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {edu.school}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {edu.period}
                  </span>
                  <span className="font-label text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant">
                    {edu.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {edu.courses.map((course, cIdx) => (
                  <span key={cIdx} className="highlighter-chip font-label text-label-sm">
                    {course}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionEducation;
