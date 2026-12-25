import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DOODLES } from '../constants';

const SectionFooter: React.FC = () => {
  return (
    <footer
      id="footer"
      className="relative overflow-hidden bg-dark-surface text-dark-on-surface py-20 md:py-28 px-page-margin"
    >
      {/* Dark charcoal paper texture */}
      <div
        className="absolute inset-0 pointer-events-none select-none opacity-45"
        style={{
          backgroundImage: "url('/assets/stitch/dark/charcoal-background.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        aria-hidden="true"
      />
      {/* Dark botanical composition on left */}
      <img
        src="/assets/stitch/dark/botanical-composition.webp"
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute -left-8 -bottom-6 w-72 h-auto object-contain opacity-45 pointer-events-none select-none"
      />
      {/* Warm terracotta dark pigment cloud on right */}
      <img
        src="/assets/stitch/dark/pigment-terracotta.webp"
        alt=""
        aria-hidden="true"
        className="absolute -right-12 -bottom-10 w-80 h-auto object-contain opacity-45 pointer-events-none select-none"
      />

      <div className="max-w-5xl mx-auto relative z-10 flex flex-col gap-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
              Let&rsquo;s <span className="italic text-[#D99B82]">connect.</span>
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
              Open to systems engineering internships, offline-first tooling, and thoughtful collaborations.
            </p>
          </div>

          <a
            href="mailto:panfam.snehil@gmail.com"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm uppercase tracking-wider transition-colors hover:bg-[#EFE6D8]"
          >
            <span>Contact Me</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="border-t border-dark-outline-variant pt-8 flex flex-wrap items-center justify-between gap-6 font-body text-body-sm text-dark-on-surface-variant">
          <a
            href="mailto:panfam.snehil@gmail.com"
            className="hover:text-dark-on-surface transition-colors"
          >
            panfam.snehil@gmail.com
          </a>

          <div className="flex items-center gap-6">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-dark-on-surface transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-dark-on-surface transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://medium.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-dark-on-surface transition-colors"
            >
              Medium
            </a>
          </div>

          <div className="flex items-center gap-2.5 text-dark-on-surface-variant">
            <DOODLES.LogoWhite className="w-5 h-5 text-dark-on-surface opacity-80" />
            <span className="font-label text-label-sm">Karnataka — 2026</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SectionFooter;
