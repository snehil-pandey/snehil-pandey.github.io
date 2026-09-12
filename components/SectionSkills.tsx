
import React from 'react';
import { DOODLES } from '../constants';

const SectionSkills: React.FC = () => {
  const clusters = [
    {
      number: "01",
      title: "Frontend Systems",
      description: "Building responsive, instant interfaces, desktop views, and component systems that remain smooth under heavy interaction.",
      tools: ["React", "TypeScript", "Flutter", "Tailwind CSS", "HTML/CSS"],
      doodle: <DOODLES.SparkleStar className="w-6 h-6 text-zinc-300" />
    },
    {
      number: "02",
      title: "Backend & Local Data",
      description: "Designing REST APIs, offline-first local databases, and reliable schema models for zero checkout latency.",
      tools: ["FastAPI", "Python", "Node.js", "SQLite", "SQL", "Express"],
      doodle: <DOODLES.Wave className="w-10 h-3 text-zinc-300" />
    },
    {
      number: "03",
      title: "Low-Resource Systems",
      description: "Optimizing memory footprints, local vector execution, and CPU performance for low-spec hardware and budget devices.",
      tools: ["C++", "Python", "ONNX Runtime", "Performance Profiling"],
      doodle: <DOODLES.Pin className="w-5 h-5 text-zinc-300" />
    },
    {
      number: "04",
      title: "Engineering Workflow",
      description: "Maintainable architecture, clean git commits, system debugging, and thorough technical documentation.",
      tools: ["Git & GitHub", "Linux / Bash", "REST Architecture", "Unit Testing"],
      doodle: <DOODLES.Scribble className="w-8 h-8 text-zinc-300" />
    }
  ];

  return (
    <section id="skills" className="py-28 md:py-36 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 bg-white relative scroll-mt-20">
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="mb-16 md:mb-20 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 text-zinc-400 mb-3">
            <span className="text-xs font-bold tracking-[0.25em] uppercase">Capabilities</span>
            <DOODLES.Wave className="w-10 h-3" />
          </div>
          <h2 className="serif text-4xl sm:text-5xl md:text-6xl italic text-zinc-900 mb-4">Technical Capabilities.</h2>
          <p className="text-zinc-500 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed">
            How I translate theoretical fundamentals into practical software, low-end hardware optimization, and offline reliability.
          </p>
        </div>

        {/* Spacious Capability Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14">
          {clusters.map((cluster, i) => (
            <div 
              key={i} 
              className="group relative bg-[#fafafa] border-2 border-dashed border-zinc-200/90 hover:border-zinc-800 p-8 sm:p-10 rounded-2xl transition-all duration-300 flex flex-col justify-between"
            >
              {/* Top Accent & Number */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-bold text-zinc-300 tracking-widest font-mono">
                  SECTION {cluster.number}
                </span>
                <div className="opacity-60 group-hover:opacity-100 transition-opacity">
                  {cluster.doodle}
                </div>
              </div>

              {/* Title & Description */}
              <div className="mb-8">
                <h3 className="serif text-2xl sm:text-3xl md:text-4xl text-zinc-900 mb-4 font-normal group-hover:italic transition-all">
                  {cluster.title}
                </h3>
                <p className="text-zinc-600 text-sm sm:text-base leading-relaxed font-normal">
                  {cluster.description}
                </p>
              </div>

              {/* Tools Tags */}
              <div className="pt-6 border-t border-zinc-200/60">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-3">
                  Core Technologies:
                </span>
                <div className="flex flex-wrap gap-2">
                  {cluster.tools.map((tool, j) => (
                    <span 
                      key={j} 
                      className="text-xs bg-white text-zinc-800 font-medium px-3 py-1 rounded-md border border-zinc-200/80 shadow-2xs group-hover:border-zinc-300 transition-colors"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Background Decor */}
      <DOODLES.DotCluster className="absolute bottom-12 right-12 w-28 text-zinc-100 pointer-events-none z-0" />
    </section>
  );
};

export default SectionSkills;

