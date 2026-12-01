import React, { useState } from 'react';
import { Check, Copy, BookmarkPlus, Sparkles } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  onSaveSnippet?: (code: string) => void;
  onAskAiAboutCode?: (code: string) => void;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Split inline code (`...`), bold (**...**), and italic (*...*) safely without dangerouslySetInnerHTML
  const tokens: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={`c-${keyIdx++}`}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-800/90 border border-slate-700/70 text-cyan-300 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      tokens.push(
        <em key={`i-${keyIdx++}`} className="italic text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function CodeBlock({
  language,
  code,
  onSaveSnippet,
  onAskAiAboutCode,
}: {
  language: string;
  code: string;
  onSaveSnippet?: (code: string) => void;
  onAskAiAboutCode?: (code: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-800 bg-[var(--theme-code-bg)]">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[var(--theme-code-header)] border-b border-slate-800/80 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wider text-slate-400">
          {language || 'python'}
        </span>
        <div className="flex items-center gap-2">
          {onAskAiAboutCode && (
            <button
              type="button"
              onClick={() => onAskAiAboutCode(code)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-800 text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask Tutor
            </button>
          )}
          {onSaveSnippet && (
            <button
              type="button"
              onClick={() => onSaveSnippet(code)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-800 text-violet-300 hover:text-violet-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save Snippet
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-[var(--theme-code-text)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cleaned = line.trim();
  if (!cleaned.includes('|')) return false;
  const cells = parseTableRow(cleaned);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  onSaveSnippet,
  onAskAiAboutCode,
}) => {
  if (!content) return null;

  const segments: { type: 'text' | 'code'; lang?: string; body: string }[] = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', body: content.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'code', lang: match[1] || 'text', body: match[2].replace(/\n$/, '') });
    lastIndex = fenceRegex.lastIndex;
  }
  if (lastIndex < content.length) {
    segments.push({ type: 'text', body: content.slice(lastIndex) });
  }

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-300">
      {segments.map((seg, sIdx) => {
        if (seg.type === 'code') {
          return (
            <CodeBlock
              key={`seg-${sIdx}`}
              language={seg.lang || 'python'}
              code={seg.body}
              onSaveSnippet={onSaveSnippet}
              onAskAiAboutCode={onAskAiAboutCode}
            />
          );
        }

        const lines = seg.body.split('\n');
        const blocks: React.ReactNode[] = [];
        let listBuffer: { ordered: boolean; items: string[] } | null = null;
        let quoteBuffer: string[] | null = null;
        let tableBuffer: string[] | null = null;

        const flushList = (keyPrefix: string) => {
          if (!listBuffer) return;
          if (listBuffer.ordered) {
            blocks.push(
              <ol key={`${keyPrefix}-ol`} className="list-decimal pl-5 space-y-1.5 text-slate-300">
                {listBuffer.items.map((it, idx) => (
                  <li key={idx}>{renderInlineFormatting(it)}</li>
                ))}
              </ol>
            );
          } else {
            blocks.push(
              <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-1.5 text-slate-300">
                {listBuffer.items.map((it, idx) => (
                  <li key={idx}>{renderInlineFormatting(it)}</li>
                ))}
              </ul>
            );
          }
          listBuffer = null;
        };

        const flushQuote = (keyPrefix: string) => {
          if (!quoteBuffer) return;
          blocks.push(
            <blockquote
              key={`${keyPrefix}-bq`}
              className="my-2 rounded-xl border-l-4 border-sky-500 bg-sky-500/10 px-4 py-3 text-xs sm:text-sm text-slate-200 space-y-1"
            >
              {quoteBuffer.map((qLine, qIdx) => (
                <p key={qIdx} className="leading-relaxed">
                  {renderInlineFormatting(qLine)}
                </p>
              ))}
            </blockquote>
          );
          quoteBuffer = null;
        };

        const flushTable = (keyPrefix: string) => {
          if (!tableBuffer || tableBuffer.length === 0) return;
          const rows = tableBuffer;
          const headerCells = parseTableRow(rows[0]);
          const bodyStart = rows.length > 1 && isTableSeparator(rows[1]) ? 2 : 1;
          const bodyRows = rows.slice(bodyStart).map(parseTableRow);

          blocks.push(
            <div
              key={`${keyPrefix}-tbl`}
              className="my-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60"
            >
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900/90 border-b border-slate-800 text-sky-300 font-semibold">
                    {headerCells.map((cell, cIdx) => (
                      <th key={cIdx} className="px-3.5 py-2.5">
                        {renderInlineFormatting(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {bodyRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-900/40">
                      {headerCells.map((_, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2.5 text-slate-300 align-top">
                          {renderInlineFormatting(row[cIdx] || '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          tableBuffer = null;
        };

        lines.forEach((rawLine, lIdx) => {
          const line = rawLine.trimEnd();
          const trimmed = line.trim();
          const keyPrefix = `${sIdx}-${lIdx}`;

          if (!trimmed) {
            flushList(keyPrefix);
            flushQuote(keyPrefix);
            flushTable(keyPrefix);
            return;
          }

          if (trimmed.startsWith('|') && trimmed.includes('|')) {
            flushList(keyPrefix);
            flushQuote(keyPrefix);
            if (!tableBuffer) tableBuffer = [];
            tableBuffer.push(trimmed);
            return;
          } else {
            flushTable(keyPrefix);
          }

          if (trimmed.startsWith('> ')) {
            flushList(keyPrefix);
            if (!quoteBuffer) quoteBuffer = [];
            quoteBuffer.push(trimmed.slice(2));
            return;
          } else if (trimmed === '>') {
            return;
          } else {
            flushQuote(keyPrefix);
          }

          if (/^[-*_]{3,}$/.test(trimmed)) {
            flushList(keyPrefix);
            blocks.push(<hr key={`${keyPrefix}-hr`} className="my-3 border-slate-800" />);
            return;
          }

          if (trimmed.startsWith('#### ')) {
            flushList(keyPrefix);
            blocks.push(
              <h5 key={`${keyPrefix}-h4`} className="text-xs font-mono uppercase tracking-wider text-violet-300 pt-2">
                {renderInlineFormatting(trimmed.slice(5))}
              </h5>
            );
            return;
          }

          if (trimmed.startsWith('### ')) {
            flushList(keyPrefix);
            blocks.push(
              <h4 key={`${keyPrefix}-h3`} className="text-sm font-semibold text-sky-300 pt-2">
                {renderInlineFormatting(trimmed.slice(4))}
              </h4>
            );
            return;
          }
          if (trimmed.startsWith('## ')) {
            flushList(keyPrefix);
            blocks.push(
              <h3 key={`${keyPrefix}-h2`} className="text-base font-display font-semibold text-white pt-3 border-b border-slate-800/60 pb-1">
                {renderInlineFormatting(trimmed.slice(3))}
              </h3>
            );
            return;
          }
          if (trimmed.startsWith('# ')) {
            flushList(keyPrefix);
            blocks.push(
              <h2 key={`${keyPrefix}-h1`} className="text-lg font-display font-bold text-white pt-3">
                {renderInlineFormatting(trimmed.slice(2))}
              </h2>
            );
            return;
          }

          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            if (!listBuffer || listBuffer.ordered) {
              flushList(keyPrefix);
              listBuffer = { ordered: false, items: [] };
            }
            listBuffer.items.push(trimmed.slice(2));
            return;
          }

          const ordMatch = trimmed.match(/^\d+\.\s+(.*)$/);
          if (ordMatch) {
            if (!listBuffer || !listBuffer.ordered) {
              flushList(keyPrefix);
              listBuffer = { ordered: true, items: [] };
            }
            listBuffer.items.push(ordMatch[1]);
            return;
          }

          flushList(keyPrefix);
          blocks.push(
            <p key={`${keyPrefix}-p`} className="text-slate-300 leading-relaxed">
              {renderInlineFormatting(trimmed)}
            </p>
          );
        });

        flushList(`${sIdx}-end`);
        flushQuote(`${sIdx}-end`);
        flushTable(`${sIdx}-end`);
        return <React.Fragment key={`txt-${sIdx}`}>{blocks}</React.Fragment>;
      })}
    </div>
  );
};
