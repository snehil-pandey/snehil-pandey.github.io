
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { DOODLES } from '../constants';

interface EducationItemProps {
  degree: string;
  school: string;
  period: string;
  status: string;
  courses: string[];
}

const EducationCardItem = ({ edu, idx, totalCount }: { edu: EducationItemProps; idx: number; totalCount: number }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  const starIcons = [DOODLES.SparkleStar, DOODLES.WobbleStar, DOODLES.BurstStar];
  const StarIcon = starIcons[idx % starIcons.length];
  const milestoneNum = totalCount - idx;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          {
            opacity: 0,
            y: 50,
          },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: cardRef.current,
              start: 'top 88%',
              end: 'top 65%',
              scrub: true,
              invalidateOnRefresh: true,
            }
          }
        );
      }

      if (pinRef.current) {
        gsap.fromTo(
          pinRef.current,
          { scale: 0, rotate: -45 },
          {
            scale: 1,
            rotate: 0,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: cardRef.current,
              start: 'top 82%',
              end: 'top 68%',
              scrub: true,
              invalidateOnRefresh: true,
            }
          }
        );
      }
    });

    return () => ctx.revert();
  }, [idx]);

  return (
    <div 
      ref={cardRef}
      className="group bg-white border-2 border-dashed border-zinc-200/90 hover:border-zinc-800 transition-colors duration-500 rounded-2xl p-6 sm:p-8 md:p-10 shadow-xs hover:shadow-md relative"
    >
      {/* Doodle Pin Accent Badge */}
      <div className="absolute -top-3 left-6 sm:left-10 bg-white px-2.5 py-0.5 rounded-full border border-zinc-200/90 flex items-center gap-1.5 z-20 shadow-2xs">
        <DOODLES.Pin className="w-3.5 h-3.5 text-zinc-800" />
        <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold tracking-widest">
          MILESTONE 0{milestoneNum}
        </span>
      </div>

      {/* Top Right Corner Doodle */}
      <div className="absolute top-6 right-6 sm:top-8 sm:right-8 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
        <StarIcon className="w-6 h-6 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
      </div>

      {/* Timeline Pin Node on Left */}
      <div 
        ref={pinRef}
        className="hidden sm:flex absolute -left-16 md:-left-20 top-8 items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-dashed border-zinc-300 text-zinc-800 group-hover:border-zinc-800 transition-colors shadow-2xs z-20"
      >
        <DOODLES.Pin className="w-4 h-4 text-zinc-800" />
      </div>

      {/* Card Header & Content */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6 border-b border-zinc-200/60 pb-6 pr-0 sm:pr-8">
        <div className="max-w-xl">
          {/* Degree Title with width-preserving italic hover */}
          <div className="relative inline-grid grid-cols-1 grid-rows-1">
            <h3 className="serif text-2xl sm:text-3xl md:text-4xl text-zinc-900 font-normal leading-tight invisible italic col-start-1 row-start-1 select-none pointer-events-none" aria-hidden="true">
              {edu.degree}
            </h3>
            <h3 className="serif text-2xl sm:text-3xl md:text-4xl text-zinc-900 font-normal leading-tight col-start-1 row-start-1 transition-all duration-300 group-hover:italic">
              {edu.degree}
            </h3>
          </div>
          <p className="text-zinc-600 text-sm md:text-base font-medium mt-2">
            {edu.school}
          </p>
        </div>

        {/* Period & Status Badge */}
        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <span className="text-xs font-mono font-bold text-zinc-400 tracking-wider">
            {edu.period}
          </span>
          <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 bg-zinc-50 text-zinc-600 rounded-md border border-zinc-200/80 shadow-2xs">
            {edu.status}
          </span>
        </div>
      </div>

      {/* Coursework Section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            Relevant Coursework & Focus
          </span>
          <DOODLES.Wave className="w-8 h-2 text-zinc-300" />
        </div>
        <div className="flex flex-wrap gap-2">
          {edu.courses.map((course: string, cIdx: number) => (
            <span 
              key={cIdx} 
              className="text-xs bg-zinc-50/80 text-zinc-700 px-3 py-1 rounded-md border border-zinc-200/80 font-medium group-hover:border-zinc-300 transition-colors shadow-2xs"
            >
              {course}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const SectionEducation: React.FC = () => {
  const lineRef = useRef<SVGPathElement>(null);

  const educationList: EducationItemProps[] = [
    {
      degree: "B.E. in Computer Science & Engineering",
      school: "Siddaganga Institute of Technology, Tumkur, Karnataka",
      period: "2025 — Present",
      status: "In Progress",
      courses: ["Data Structures & Algorithms", "Database Management Systems", "Operating Systems", "AI Foundations (Theory)", "Computer Networks", "Software Engineering"]
    },
    {
      degree: "Higher Secondary Education (Class XI & XII)",
      school: "Chinmaya Vidyalaya, Bokaro Steel City, Jharkhand",
      period: "2023 — 2025",
      status: "Completed",
      courses: ["Computer Science (Python Core)", "Physics", "Mathematics", "Chemistry"]
    },
    {
      degree: "Primary & Secondary Education (Nursery — Class X)",
      school: "Holy Family School, Bhagalpur, Bihar",
      period: "2011 — 2023",
      status: "Completed",
      courses: ["Computer Science (HTML, Java Basics, Turbo C++)", "Self-Taught Web Programming", "General Science", "Mathematics"]
    }
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(lineRef.current,
          { strokeDasharray: 2000, strokeDashoffset: 2000 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.education-track',
              start: 'top 70%',
              end: 'bottom 70%',
              scrub: true,
              invalidateOnRefresh: true,
            }
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section id="education" className="py-24 md:py-32 bg-white relative scroll-mt-20 max-md:landscape:py-12">
      <div className="max-w-4xl mx-auto px-6 md:px-8 relative education-track">
        
        {/* Header */}
        <div className="mb-16 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 text-zinc-400 mb-3">
            <DOODLES.BurstStar className="w-5 h-5 text-zinc-400" />
            <span className="text-xs font-bold tracking-[0.25em] uppercase">Academic Journey</span>
            <DOODLES.Wave className="w-10 h-3" />
          </div>
          <h2 className="serif text-4xl sm:text-5xl md:text-6xl italic text-zinc-900 mb-3">Education.</h2>
          <p className="text-zinc-500 text-sm md:text-base max-w-xl">
            Core computer science coursework and academic timeline.
          </p>
        </div>

        {/* Animated Dashed SVG Timeline Path */}
        <div className="absolute left-8 md:left-12 top-44 bottom-10 hidden sm:block pointer-events-none z-0 w-12">
          <svg width="60" height="100%" viewBox="0 0 60 800" preserveAspectRatio="none" fill="none" className="h-full">
            <path
              ref={lineRef}
              d="M 30 0 C 45 150, 15 300, 30 450 C 45 600, 15 700, 30 800"
              stroke="#18181b"
              strokeWidth="2.5"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Education Timeline Cards */}
        <div className="relative z-10 space-y-10 sm:pl-16 md:pl-20">
          {educationList.map((edu, idx) => (
            <EducationCardItem key={idx} edu={edu} idx={idx} totalCount={educationList.length} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionEducation;


