import React from 'react';
import { TOOL_GROUPS } from '@/data/portfolio';

function renderBrandIcon(id: string) {
  switch (id) {
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H5.9S3 6.2 3 10.6s2.5 4.2 2.5 4.2h1.5v-2.1s-.1-2.5 2.4-2.5h4.2s2.3 0 2.3-2.3V4.4S16.3 2 11.9 2zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6zM12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6.1s2.9.3 2.9-4.1-2.5-4.2-2.5-4.2H17v2.1s.1 2.5-2.4 2.5h-4.2s-2.3 0-2.3 2.3v3.5S7.7 22 12.1 22zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z" />
        </svg>
      );
    case 'pytorch':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M12 2.2 8.7 5.5a6.5 6.5 0 1 0 9.2 0l-1.4 1.4a4.5 4.5 0 1 1-6.4 0L12 5V2.2zm3.2 2.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
        </svg>
      );
    case 'huggingface':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="9.2" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
          <path d="M8.5 14.3c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2" strokeLinecap="round" />
        </svg>
      );
    case 'langgraph':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="6" cy="7" r="2.2" />
          <circle cx="18" cy="7" r="2.2" />
          <circle cx="12" cy="17" r="2.2" />
          <path d="M8.2 7h7.6M7.2 8.8l3.5 6.3M16.8 8.8l-3.5 6.3" />
        </svg>
      );
    case 'qdrant':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'faiss':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <circle cx="16.8" cy="16.8" r="3.2" />
        </svg>
      );
    case 'fastapi':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-.8 14.8v-4.2H8.5L13.3 5v4.4H16z" />
        </svg>
      );
    case 'sqlite':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
          <path d="M5 6.5v11c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-11" />
          <path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" />
        </svg>
      );
    case 'redis':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="m12 3 9 3.8-9 3.8-9-3.8L12 3zm0 9.6 9-3.8v3.6l-9 3.8-9-3.8V8.8l9 3.8zm0 5 9-3.8v3.4L12 21l-9-3.8v-3.4l9 3.8z" />
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M13 6h2.5v2.5H13V6zm-3.2 0h2.5v2.5H9.8V6zm0 3.2h2.5v2.5H9.8V9.2zm-3.2 0h2.5v2.5H6.6V9.2zm6.4 0h2.5v2.5H13V9.2zm7.8 2c-.5-.4-1.7-.5-2.3-.3-.2-.8-.7-1.5-1.4-2l-.4-.3-.3.4c-.4.6-.5 1.5-.3 2.2-.3.2-.8.4-1.5.4H3.2c-.3 1.7.2 3.8 1.5 5.1 1.3 1.3 3.2 2 5.7 2 5.3 0 8.9-2.4 10.6-6.9.7 0 2.1 0 2.8-1.4l.1-.3-.1-.1z" />
        </svg>
      );
    case 'aws':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4.5 14.5c2.2 2.2 5.2 3.3 8.5 3.3 3 0 5.6-.9 7.5-2.6" strokeLinecap="round" />
          <path d="M18.2 14.3h2.8v2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m7 11 2.1-6h1.2l2.1 6M7.6 9.2h4.2M14 5l1.3 6 1.5-4.3L18.3 11l1.3-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'nginx':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M12 2 3.3 7v10L12 22l8.7-5V7L12 2zm3.7 13.7h-1.8l-3.8-5.4v5.4H8.3V8.3h1.8l3.8 5.4V8.3h1.8v7.4z" />
        </svg>
      );
    case 'ros2':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <circle cx="7" cy="7" r="2" />
          <circle cx="12" cy="7" r="2" />
          <circle cx="17" cy="7" r="2" />
          <circle cx="7" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="17" cy="12" r="2" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="12" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    case 'gazebo':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,3 20,7.5 12,12 4,7.5" />
          <path d="M4 7.5v9L12 21l8-4.5v-9" />
          <line x1="12" y1="12" x2="12" y2="21" />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="7" cy="6.5" r="2" />
          <circle cx="7" cy="17.5" r="2" />
          <circle cx="17" cy="10" r="2" />
          <path d="M7 8.5v7M7 13c3.5 0 10 .5 10-1" />
        </svg>
      );
    case 'cpp':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M10 8a4.5 4.5 0 1 0 0 8" strokeLinecap="round" />
          <path d="M14.5 10.5v3M13 12h3M19 10.5v3M17.5 12h3" strokeLinecap="round" />
        </svg>
      );
    case 'linux':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polyline points="5 8 9.5 12 5 16" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="12" y1="16" x2="19" y2="16" strokeLinecap="round" />
        </svg>
      );
    case 'langchain':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M9.5 14.5 7 17a3 3 0 0 1-4.2-4.2l2.5-2.5a3 3 0 0 1 4.2 0" strokeLinecap="round" />
          <path d="m14.5 9.5 2.5-2.5a3 3 0 1 1 4.2 4.2l-2.5 2.5a3 3 0 0 1-4.2 0" strokeLinecap="round" />
          <line x1="9" y1="15" x2="15" y2="9" strokeLinecap="round" />
        </svg>
      );
    case 'scikitlearn':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="9.5" cy="12" r="5.5" />
          <circle cx="15.5" cy="13.5" r="4" />
        </svg>
      );
    case 'pydantic':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 3 4.5 7v5.5c0 4.2 3.2 7.4 7.5 8.5 4.3-1.1 7.5-4.3 7.5-8.5V7L12 3z" />
          <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'prometheus':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 6.5c1.8 2.4 2.5 4.2 2.5 5.8a2.5 2.5 0 0 1-5 0c0-1.6.7-3.4 2.5-5.8z" />
          <line x1="8" y1="17.2" x2="16" y2="17.2" strokeLinecap="round" />
        </svg>
      );
    case 'whisper':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 12v0M8 8v8M12 5v14M16 8v8M20 12v0" strokeLinecap="round" />
        </svg>
      );
    case 'opencv':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="7" r="2.8" />
          <circle cx="7.5" cy="15.5" r="2.8" />
          <circle cx="16.5" cy="15.5" r="2.8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8.5 10h4.5M10.8 10v6M14.5 15.3c.5.5 1.1.7 1.8.7 1 0 1.7-.5 1.7-1.2 0-.8-.7-1.1-1.6-1.4-.9-.3-1.6-.6-1.6-1.4 0-.7.7-1.2 1.6-1.2.6 0 1.1.2 1.5.5" strokeLinecap="round" />
        </svg>
      );
  }
}

const TechTools: React.FC = () => {
  return (
    <section aria-labelledby="tools-heading" className="py-16 sm:py-20 hairline-rule">
      <div className="editorial-container space-y-8">
        <h2 id="tools-heading" className="section-heading font-semibold text-foreground">
          Tools I work with
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TOOL_GROUPS.map((group) => (
            <div key={group.label} className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {group.label}
              </p>

              <ul className="grid grid-cols-2 gap-2.5">
                {group.items.map((tool) => (
                  <li key={tool.id}>
                    <div
                      className="group flex items-center gap-2.5 px-3 py-2 rounded-lg border border-border bg-card/85 stage-surface text-sm text-muted-foreground hover:text-foreground hover:border-border transition-colors"
                    >
                      <span
                        className="text-muted-foreground transition-colors duration-200 group-hover:[color:var(--brand)]"
                        style={{ '--brand': tool.accent } as React.CSSProperties}
                      >
                        {renderBrandIcon(tool.id)}
                      </span>
                      <span className="truncate">{tool.name}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechTools;
