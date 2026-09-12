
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
  const contentRef = React.useRef<HTMLDivElement>(null);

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

  // Prevent body scroll when reader is open
  useEffect(() => {
    const body = document.body;

    if (isOpen) {
      body.style.overflow = 'hidden';
    } else {
      body.style.overflow = '';
    }
    return () => {
      body.style.overflow = '';
    };
  }, [isOpen]);

  const handleFileSelect = (link: string) => {
    setCurrentUrl(link);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const renderTree = (items: StructureItem[], depth = 0) => {
    return items.map((node, idx) => (
      <div key={`${node.name}-${idx}`}>
        <div 
          onClick={() => node.type === 'file' && node.link && handleFileSelect(node.link)}
          className={`flex items-center gap-2 py-1.5 px-3 rounded-md transition-colors cursor-pointer text-sm ${
            node.type === 'file' 
              ? (currentUrl === node.link ? 'bg-zinc-100 text-zinc-900 font-bold' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50')
              : 'text-zinc-400 font-medium'
          }`}
          style={{ paddingLeft: `${(depth * 12) + 12}px` }}
        >
          {node.type === 'folder' ? <Folder size={14} /> : <FileText size={14} />}
          <span className="truncate">{node.name}</span>
        </div>
        {node.type === 'folder' && node.children && renderTree(node.children, depth + 1)}
      </div>
    ));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-white flex flex-col"
        >
          {/* Header */}
          <header className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-center gap-4">
              {isBunch && (
                <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="p-2 hover:bg-zinc-100 rounded-full transition-colors text-zinc-500 hover:text-zinc-900"
                  aria-label="Toggle Sidebar"
                >
                  <Menu size={20} />
                </button>
              )}
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 font-bold mb-1">
                  {type === 'project' ? 'Project / Documentation' : 'Writing / Notebook'}
                </span>
                <h2 className="serif text-2xl italic leading-none">{title}</h2>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              {projectUrl && isLiveAvail && (
                <a 
                  href={projectUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-zinc-900 text-white rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors"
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
                className="p-2 hover:bg-zinc-100 rounded-full transition-colors text-zinc-400 hover:text-zinc-900"
                title={repoUrl ? "View Repository" : "View Source"}
              >
                <ExternalLink size={20} />
              </a>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-zinc-100 rounded-full transition-colors text-zinc-900"
                aria-label="Close"
              >
                <X size={24} />
              </button>
            </div>
          </header>

          <div className="flex-1 flex overflow-hidden relative">
            {/* Sidebar */}
            <AnimatePresence initial={false}>
              {isBunch && isSidebarOpen && (
                <motion.aside 
                  initial={{ x: -280, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -280, opacity: 0 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="absolute md:relative inset-y-0 left-0 w-[280px] border-r border-zinc-100 bg-white md:bg-zinc-50/30 overflow-y-auto z-50 shadow-xl md:shadow-none"
                >
                  <div className="p-6">
                    <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-6 flex items-center gap-2">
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
                className="fixed inset-0 bg-black/5 z-40 md:hidden" 
                onClick={() => setIsSidebarOpen(false)}
              />
            )}

            {/* Content Area */}
            <div ref={contentRef} className="flex-1 overflow-y-auto px-6 py-12 md:py-24 scroll-smooth relative">
              <div className="max-w-3xl mx-auto">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-32 text-zinc-400">
                    <Loader2 className="animate-spin mb-4" size={32} />
                    <p className="serif italic text-lg">Fetching ink...</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-32">
                    <p className="text-red-500 mb-4">Error: {error}</p>
                    <button onClick={onClose} className="text-zinc-900 underline">Go back</button>
                  </div>
                ) : (
                  <article className="markdown-body prose prose-zinc prose-lg max-w-none">
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm, remarkMath]} 
                      rehypePlugins={[rehypeRaw, rehypeKatex]}
                      components={{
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
          <footer className="px-6 py-4 border-t border-zinc-100 bg-zinc-50/50 text-[10px] uppercase tracking-widest text-zinc-400 font-bold flex justify-between items-center">
            <span>End of entry.</span>
            <button 
              onClick={() => contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 hover:text-zinc-900 transition-colors group"
            >
              <span>Back to Top</span>
              <ArrowUp size={12} className="group-hover:-translate-y-1 transition-transform" />
            </button>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MarkdownReader;
