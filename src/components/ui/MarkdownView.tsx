import type { ReactNode } from 'react';

/**
 * Zero-dependency, XSS-safe Markdown-to-React renderer for case studies and notes.
 * Never uses `dangerouslySetInnerHTML`: raw HTML tags are rendered strictly as text,
 * and link URLs are restricted to safe protocols (NFR-06).
 */

function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (trimmed.startsWith('#')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

const INLINE_PATTERN = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\((?:[^()]+|\([^()]*\))+\))/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;

    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={key}
          className="rounded-[4px] bg-bg-surface-alt px-1.5 py-0.5 font-mono text-[0.9em] text-text-tag"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={key} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    const linkMatch = /^\[([^\]]+)\]\(((?:[^()]+|\([^()]*\))+)\)$/.exec(part);
    if (linkMatch) {
      const label = linkMatch[1];
      const safeUrl = sanitizeHref(linkMatch[2]);
      if (safeUrl) {
        const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
        return (
          <a
            key={key}
            href={safeUrl}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="underline underline-offset-2"
          >
            {label}
          </a>
        );
      }
      return label;
    }

    return part;
  });
}

export interface MarkdownViewProps {
  content: string;
  className?: string;
}

export function MarkdownView({ content, className = '' }: MarkdownViewProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];

  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push(
        <pre
          key={`code-${blockIdx++}`}
          className="overflow-x-auto rounded-[8px] border border-border-card bg-bg-input p-4 font-mono text-[13px] leading-relaxed text-text-primary"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Headings
    const headingMatch = /^(#{2,4})\s+(.*)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const key = `h-${blockIdx++}`;
      if (level === 2) {
        blocks.push(
          <h3 key={key} className="font-heading m-0 pt-2 text-[20px] font-semibold text-white">
            {renderInline(text, key)}
          </h3>,
        );
      } else {
        blocks.push(
          <h4
            key={key}
            className="font-heading m-0 pt-1 text-[16.5px] font-semibold text-text-primary"
          >
            {renderInline(text, key)}
          </h4>,
        );
      }
      i += 1;
      continue;
    }

    // Blockquote
    if (line.trimStart().startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith('> ')) {
        quoteLines.push(lines[i].trimStart().slice(2));
        i += 1;
      }
      const key = `q-${blockIdx++}`;
      blocks.push(
        <blockquote
          key={key}
          className="m-0 border-l-2 border-border-secondary-btn pl-4 italic text-text-muted"
        >
          {renderInline(quoteLines.join(' '), key)}
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line.trimStart())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trimStart())) {
        items.push(lines[i].trimStart().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      const key = `ul-${blockIdx++}`;
      blocks.push(
        <ul key={key} className="m-0 list-disc space-y-1.5 pl-5 text-text-primary">
          {items.map((item, idx) => (
            <li key={`${key}-${idx}`}>{renderInline(item, `${key}-${idx}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line.trimStart())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trimStart())) {
        items.push(lines[i].trimStart().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      const key = `ol-${blockIdx++}`;
      blocks.push(
        <ol key={key} className="m-0 list-decimal space-y-1.5 pl-5 text-text-primary">
          {items.map((item, idx) => (
            <li key={`${key}-${idx}`}>{renderInline(item, `${key}-${idx}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      blocks.push(
        <hr key={`hr-${blockIdx++}`} className="border-0 border-t border-border-subtle" />,
      );
      i += 1;
      continue;
    }

    // Paragraph (consume consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^#{2,4}\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trimStart()) &&
      !/^\d+\.\s+/.test(lines[i].trimStart()) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    const key = `p-${blockIdx++}`;
    blocks.push(
      <p key={key} className="m-0 leading-relaxed text-text-primary">
        {renderInline(paraLines.join(' '), key)}
      </p>,
    );
  }

  return (
    <div className={['flex flex-col gap-4 break-words', className].filter(Boolean).join(' ')}>
      {blocks}
    </div>
  );
}
