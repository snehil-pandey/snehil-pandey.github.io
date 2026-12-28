
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Loader2, Folder, FileText, Menu, ArrowUp } from 'lucide-react';
import { StructureItem } from '../writingLinks';
import Mermaid from './Mermaid';
import MarkdownImageViewer from './MarkdownImageViewer';

// Import KaTeX styles for math rendering
import 'katex/dist/katex.min.css';

interface MarkdownReaderProps {
  url: string;
  repoUrl?: string;
  projectUrl?: string;
  isLiveAvail?: boolean;
  type?: 'writing' | 'project';
  isBunch?: boolean;
  structure?: StructureItem[];
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

const MarkdownReader: React.FC<MarkdownReaderProps> = ({ 
  url, 
  repoUrl, 
  projectUrl,
  isLiveAvail,
  type = 'writing',
  isBunch,
  structure,
  isOpen, 
  onClose, 
  title 
}) => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>(url);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [readProgress, setReadProgress] = useState<number>(0);
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  // Fetch Content
  useEffect(() => {
    if (isOpen && currentUrl) {
      setLoading(true);
      setError(null);
      fetch(currentUrl)
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch content');
          return res.text();
        })
        .then(data => {
          setContent(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [isOpen, currentUrl]);

  // Reset state when opening a new repo
  useEffect(() => {
    if (isOpen) {
      setCurrentUrl(url);
      // On mobile, start with sidebar closed if it's a bunch
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    }
  }, [isOpen, url]);

  // Prevent body scroll when reader is open, manage focus & Escape key
  useEffect(() => {
    const body = document.body;

    let focusRafId: number | null = null;
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      body.style.overflow = 'hidden';
      focusRafId = requestAnimationFrame(() => {
        focusRafId = null;
        closeBtnRef.current?.focus();
      });
    } else {
      body.style.overflow = '';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (focusRafId !== null) cancelAnimationFrame(focusRafId);
      body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      if (isOpen) {
        previousFocusRef.current?.focus?.();
      }
    };
  }, [isOpen, onClose]);

  const handleScroll = () => {
    const el = contentRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(0);
      return;
    }
    setReadProgress(Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100)));
  };

  const handleFileSelect = (link: string) => {
    setCurrentUrl(link);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const renderTree = (items: StructureItem[], depth = 0) => {
    return items.map((node, idx) => (
      <div key={`${node.name}-${idx}`}>
        {node.type === 'file' ? (
          <button
            type="button"
            onClick={() => node.link && handleFileSelect(node.link)}
            className={`w-full text-left flex items-center gap-2 py-1.5 px-3 rounded-md transition-colors cursor-pointer text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent ${
              currentUrl === node.link
                ? 'bg-warm-beige-wash text-light-on-surface font-semibold'
                : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container'
            }`}
            style={{ paddingLeft: `${depth * 12 + 12}px` }}
          >
            <FileText size={14} className="shrink-0" />
            <span className="truncate">{node.name}</span>
          </button>
        ) : (
          <div
            className="flex items-center gap-2 py-1.5 px-3 text-light-on-surface-variant/75 font-medium text-sm"
            style={{ paddingLeft: `${depth * 12 + 12}px` }}
          >
            <Folder size={14} className="shrink-0" />
            <span className="truncate">{node.name}</span>
          </div>
        )}
        {node.type === 'folder' && node.children && renderTree(node.children, depth + 1)}
      </div>
    ));
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="markdown-reader-dialog"
            role="dialog"
          aria-modal="true"
          aria-labelledby="markdown-reader-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-light-surface text-light-on-surface flex flex-col"
        >
          <div className="paper-grain fixed inset-0 pointer-events-none z-0" aria-hidden="true" />

          {/* Header */}
          <header className="reader-header border-b border-light-outline-variant flex items-center justify-between gap-2 bg-light-surface backdrop-blur-md sticky top-0 z-10 relative shrink-0">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              {isBunch && (
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="p-1.5 sm:p-2 shrink-0 hover:bg-light-surface-container rounded-full transition-colors text-light-on-surface-variant hover:text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
                  aria-label="Toggle Sidebar"
                >
                  <Menu size={20} />
                </button>
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-light-on-surface-variant mb-0.5 sm:mb-1 truncate">
                  {type === 'project' ? 'Project / Documentation' : 'Writing / Notebook'}
                </span>
                <h2 id="markdown-reader-title" className="reader-title font-headline italic leading-none text-light-on-surface truncate">
                  {title}
                </h2>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {projectUrl && isLiveAvail && (
                <a 
                  href={projectUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 bg-light-primary text-light-on-primary rounded-full font-label text-xs font-medium uppercase tracking-widest hover:bg-light-primary-container transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
                >
                  <span className="hidden sm:inline">View Live</span>
                  <span className="sm:hidden">Live</span>
                  <ExternalLink size={12} />
                </a>
              )}
              <a 
                href={repoUrl || url} 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label={repoUrl ? "View Repository" : "View Source"}
                className="p-2 hover:bg-light-surface-container rounded-full transition-colors text-light-on-surface-variant hover:text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
                title={repoUrl ? "View Repository" : "View Source"}
              >
                <ExternalLink size={20} />
              </a>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="p-2 hover:bg-light-surface-container rounded-full transition-colors text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
                aria-label="Close Reader"
              >
                <X size={24} />
              </button>
            </div>

            {/* Subtle reading progress indicator */}
            <div
              className="absolute bottom-0 left-0 h-[2px] bg-terracotta-accent transition-[width] duration-150 ease-out"
              style={{ width: `${readProgress}%` }}
              aria-hidden="true"
            />
          </header>

          <div className="flex-1 flex overflow-hidden relative z-10">
            {/* Sidebar */}
            <AnimatePresence initial={false}>
              {isBunch && isSidebarOpen && (
                <motion.aside 
                  initial={{ x: -280, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -280, opacity: 0 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="absolute md:relative inset-y-0 left-0 w-[min(280px,82vw)] border-r border-light-outline-variant bg-light-surface-container-low overflow-y-auto z-50 shadow-xl md:shadow-none"
                >
                  <div className="p-4 sm:p-6">
                    <h3 className="font-label text-xs uppercase tracking-widest text-light-on-surface-variant mb-6 flex items-center gap-2">
                      <Folder size={12} />
                      Collection Contents
                    </h3>
                    <div className="space-y-0.5">
                      {structure && renderTree(structure)}
                    </div>
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>

            {/* Mobile Sidebar Overlay */}
            {isBunch && isSidebarOpen && (
              <div 
                className="fixed inset-0 z-40 md:hidden"
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
                onClick={() => setIsSidebarOpen(false)}
              />
            )}

            {/* Content Area */}
            <div ref={contentRef} onScroll={handleScroll} className="reader-body-scroll flex-1 overflow-y-auto scroll-smooth relative">
              <div className="max-w-3xl mx-auto min-w-0">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-32 text-light-on-surface-variant">
                    <Loader2 className="animate-spin mb-4 text-terracotta-accent" size={32} />
                    <p className="font-headline italic text-xl">Fetching ink...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-32">
                    <p className="text-terracotta-accent font-body mb-4">Error: {error}</p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs uppercase tracking-wider hover:bg-light-primary-container transition-colors"
                    >
                      Return to portfolio
                    </button>
                  </div>
                ) : (
                  <article className="markdown-body prose prose-lg max-w-none">
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm, remarkMath]} 
                      rehypePlugins={[rehypeRaw, rehypeKatex]}
                      components={{
                        img({ src, alt, ...props }: any) {
                          let resolvedSrc = src || '';
                          if (
                            resolvedSrc &&
                            !/^(https?:|data:|\/)/.test(resolvedSrc) &&
                            currentUrl &&
                            typeof window !== 'undefined'
                          ) {
                            try {
                              resolvedSrc = new URL(resolvedSrc, new URL(currentUrl, window.location.origin)).pathname;
                            } catch {
                              // keep original
                            }
                          }
                          return (
                            <img
                              src={resolvedSrc}
                              alt={alt || ''}
                              loading="lazy"
                              decoding="async"
                              title="Click to inspect & zoom"
                              onClick={() => resolvedSrc && setZoomImage({ src: resolvedSrc, alt: alt || '' })}
                              className="max-w-full h-auto rounded-sm my-4 cursor-zoom-in transition-opacity hover:opacity-90"
                              {...props}
                            />
                          );
                        },
                        a({ href, children, ...props }: any) {
                          const targetHref = href || '';
                          const isRelMd =
                            targetHref &&
                            !/^(https?:|mailto:|#|\/)/.test(targetHref) &&
                            /\.md($|#)/i.test(targetHref);
                          if (isRelMd && currentUrl && typeof window !== 'undefined') {
                            let resolved = targetHref;
                            try {
                              resolved = new URL(targetHref, new URL(currentUrl, window.location.origin)).pathname;
                            } catch {
                              // keep original
                            }
                            return (
                              <a
                                href={resolved}
                                onClick={(e) => {
                                  e.preventDefault();
                                  setCurrentUrl(resolved);
                                  contentRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                                }}
                                {...props}
                              >
                                {children}
                              </a>
                            );
                          }
                          return (
                            <a href={href} {...props}>
                              {children}
                            </a>
                          );
                        },
                        table({ children, ...props }: any) {
                          return (
                            <div className="w-full overflow-x-auto my-4">
                              <table {...props}>{children}</table>
                            </div>
                          );
                        },
                        code({ node, className, children, ...props }: any) {
                          const match = /language-(\w+)/.exec(className || '');
                          const language = match ? match[1] : '';
                          const codeString = String(children).replace(/\n$/, '');

                          if (language === 'mermaid') {
                            return <Mermaid code={codeString} />;
                          }

                          return (
                            <code className={className} {...props}>
                              {children}
                            </code>
                          );
                        }
                      }}
                    >
                      {content}
                    </ReactMarkdown>
                  </article>
                )}
              </div>
            </div>
          </div>

          {/* Footer Progress or Info */}
          <footer className="reader-footer border-t border-light-outline-variant bg-light-surface-container-low font-label text-xs uppercase tracking-widest text-light-on-surface-variant flex justify-between items-center gap-3 shrink-0 relative z-10">
            <span>End of entry.</span>
            <button
              type="button"
              onClick={() => contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 hover:text-light-on-surface transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent rounded-full px-2 py-1"
            >
              <span>Back to Top</span>
              <ArrowUp size={12} className="group-hover:-translate-y-1 transition-transform" />
            </button>
          </footer>
        </motion.div>
        )}
      </AnimatePresence>
      <MarkdownImageViewer
        src={zoomImage?.src ?? null}
        alt={zoomImage?.alt ?? ''}
        onClose={() => setZoomImage(null)}
      />
    </>
  );
};

export default MarkdownReader;
