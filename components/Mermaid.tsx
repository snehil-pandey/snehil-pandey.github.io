import React, { useEffect, useState, useId } from 'react';
import mermaid from 'mermaid';

interface MermaidProps {
  code: string;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'loose',
  fontFamily: 'ui-sans-serif, system-ui, sans-serif',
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
      <div className="my-6 p-4 rounded-xl bg-red-50/60 border border-red-200/60 text-red-600 text-xs font-mono overflow-x-auto">
        <p className="font-bold mb-1">Mermaid Diagram Error</p>
        <pre className="whitespace-pre-wrap">{error}</pre>
        <div className="mt-2 pt-2 border-t border-red-200/40 text-zinc-500">
          <pre className="text-[11px]">{code}</pre>
        </div>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-6 p-8 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-xs text-zinc-400 font-mono animate-pulse">
        Rendering diagram...
      </div>
    );
  }

  return (
    <div className="my-8 p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-xs overflow-x-auto flex justify-center items-center">
      <div
        className="mermaid-svg-container w-full flex justify-center max-w-full overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
};

export default Mermaid;
