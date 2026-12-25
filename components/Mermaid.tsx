import React, { useEffect, useState, useId } from 'react';
import mermaid from 'mermaid';

interface MermaidProps {
  code: string;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    primaryColor: '#EFE6D8',
    primaryTextColor: '#1B1C19',
    primaryBorderColor: '#D2C6B2',
    lineColor: '#45474A',
    secondaryColor: '#F5F3EE',
    tertiaryColor: '#FBF9F4',
    fontFamily: '"Lato", "Inter", sans-serif',
  },
  securityLevel: 'loose',
  fontFamily: '"Lato", "Inter", sans-serif',
});

export const Mermaid: React.FC<MermaidProps> = ({ code }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const rawId = useId().replace(/:/g, '');
  const containerId = `mermaid-render-${rawId}`;

  useEffect(() => {
    let isMounted = true;
    setError(null);

    mermaid
      .render(containerId, code.trim())
      .then(({ svg }) => {
        if (isMounted) {
          setSvg(svg);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Mermaid render error:', err);
          setError(err?.message || 'Invalid Mermaid syntax');
          // Clean up stray mermaid element if generated in DOM
          const errorElem = document.getElementById(containerId);
          if (errorElem) errorElem.remove();
          const errorContainer = document.getElementById(`d${containerId}`);
          if (errorContainer) errorContainer.remove();
        }
      });

    return () => {
      isMounted = false;
    };
  }, [code, containerId]);

  if (error) {
    return (
      <div className="my-6 p-4 rounded-xl bg-light-tertiary-container/60 border border-terracotta-accent/30 text-terracotta-accent text-xs font-label overflow-x-auto">
        <p className="font-bold mb-1">Mermaid Diagram Error</p>
        <pre className="whitespace-pre-wrap">{error}</pre>
        <div className="mt-2 pt-2 border-t border-terracotta-accent/20 text-light-on-surface-variant">
          <pre className="text-[11px]">{code}</pre>
        </div>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-6 p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-xs text-light-on-surface-variant font-label animate-pulse">
        Rendering diagram...
      </div>
    );
  }

  return (
    <div className="my-8 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto flex justify-center items-center">
      <div
        className="mermaid-svg-container w-full flex justify-center max-w-full overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
};

export default Mermaid;
