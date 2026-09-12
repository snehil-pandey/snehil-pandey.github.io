
import React from 'react';
import { DOODLES } from '../constants';

const SectionFocus: React.FC = () => {
  const focuses = [
    {
      title: "Low-Spec Hardware Benchmarking",
      description: "Testing application memory footprints and UI thread rendering on budget $100 POS devices and low-spec laptops.",
      status: "Active",
      tag: "Systems"
    },
    {
      title: "Local AI & Quantized Embeddings",
      description: "Running lightweight vector search & ONNX models locally without requiring cloud GPUs or external network calls.",
      status: "Exploring",
      tag: "On-Device AI"
    },
    {
      title: "Conflict-Free Offline Storage",
      description: "Designing resilient local SQLite database schemas with background sync for intermittent network connectivity.",
      status: "In Progress",
      tag: "Architecture"
    },
    {
      title: "High-Density POS Interfaces",
      description: "Structuring keyboard-first, zero-click checkout interactions for high-volume retail environments.",
      status: "Continuous",
      tag: "UX Engineering"
    }
  ];

  return (
    <section id="focus" className="pt-16 md:pt-20 pb-24 md:pb-32 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 bg-white relative overflow-hidden scroll-mt-20 border-t border-zinc-50 max-md:landscape:pt-8 max-md:landscape:pb-8">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-16 md:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="serif text-5xl sm:text-6xl italic mb-6">On My Radar.</h2>
            <p className="text-zinc-400 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] max-w-md">
              What I'm currently learning, building, and exploring in the world of technology.
            </p>
          </div>
          <div className="hidden md:block">
            <DOODLES.WobbleStar className="w-12 h-12 text-zinc-300" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12 md:gap-y-20">
          {focuses.map((focus, i) => (
            <div key={i} className="group relative">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300">
                    {focus.tag}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 bg-zinc-50 text-zinc-400 rounded-sm border border-zinc-100">
                    {focus.status}
                  </span>
                </div>
                <div>
                  <h3 className="serif text-2xl sm:text-3xl mb-3 text-zinc-900 transition-all duration-300">
                    {focus.title}
                  </h3>
                  <p className="text-zinc-500 leading-relaxed text-sm sm:text-base max-w-md">
                    {focus.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionFocus;
