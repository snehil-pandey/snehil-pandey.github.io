import React, { useEffect, useState, useId } from 'react';
import mermaid from 'mermaid';
import { useTheme } from '../src/hooks/useTheme';

interface MermaidProps {
  code: string;
}

function configureMermaid(isDark: boolean) {
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    themeVariables: isDark
      ? {
          primaryColor: '#211F1D',
          primaryTextColor: '#E9E0D4',
          primaryBorderColor: '#B77B62',
          lineColor: '#BDB1A2',
          secondaryColor: '#292623',
          tertiaryColor: '#181715',
          fontFamily: '"Lato", "Inter", sans-serif',
        }
      : {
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
}

export const Mermaid: React.FC<MermaidProps> = ({ code }) => {
  const { isDark } = useTheme();
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const rawId = useId().replace(/:/g, '');
  const themeTag = isDark ? 'dark' : 'light';
  const containerId = `mermaid-render-${rawId}-${themeTag}`;

  useEffect(() => {
    let isMounted = true;
    setError(null);
    configureMermaid(isDark);

    mermaid
      .render(containerId, code.trim())
      .then(({ svg: rendered }) => {
        if (isMounted) {
          setSvg(rendered);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Mermaid render error:', err);
          setError(err?.message || 'Invalid Mermaid syntax');
          const errorElem = document.getElementById(containerId);
          if (errorElem) errorElem.remove();
          const errorContainer = document.getElementById(`d${containerId}`);
          if (errorContainer) errorContainer.remove();
        }
      });

    return () => {
      isMounted = false;
    };
  }, [code, containerId, isDark]);

  if (error) {
    return (
      <div className="my-6 p-4 rounded-xl bg-light-tertiary-container border border-terracotta-accent text-terracotta-accent text-xs font-label overflow-x-auto">
        <p className="font-bold mb-1">Mermaid Diagram Error</p>
        <pre className="whitespace-pre-wrap">{error}</pre>
        <div className="mt-2 pt-2 border-t border-terracotta-accent/20 text-light-on-surface-variant">
          <pre className="text-xs">{code}</pre>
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
    <div className="my-6 sm:my-8 p-3 sm:p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto flex justify-center items-center max-w-full">
      <div
        className="mermaid-svg-container w-full flex justify-center max-w-full overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
};

export default Mermaid;
