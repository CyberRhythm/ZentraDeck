import React, { useMemo, useRef } from 'react';

interface YamlEditorProps {
  value: string;
  onChange: (next: string) => void;
  readOnly?: boolean;
  heightClass?: string;
}

function renderYamlLine(line: string, lineIdx: number): React.ReactNode {
  if (!line) return '\n';

  // Full-line comment
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return (
      <span key={lineIdx} className="text-slate-500 italic">
        {line}
        {'\n'}
      </span>
    );
  }

  // Split inline comment outside quotes
  let codePart = line;
  let commentPart = '';
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble && (i === 0 || line[i - 1] === ' ')) {
      codePart = line.slice(0, i);
      commentPart = line.slice(i);
      break;
    }
  }

  // Match optional indent + optional list dash + key: value
  const kvMatch = codePart.match(/^(\s*)(-\s+)?([A-Za-z0-9_.-]+)(:)(\s*)(.*)$/);
  if (kvMatch) {
    const [, indent, dash, key, colon, space, val] = kvMatch;
    return (
      <span key={lineIdx}>
        {indent}
        {dash && <span className="text-fuchsia-400">{dash}</span>}
        <span className="text-cyan-300">{key}</span>
        <span className="text-slate-400">{colon}</span>
        {space}
        {renderYamlValue(val)}
        {commentPart && <span className="text-slate-500 italic">{commentPart}</span>}
        {'\n'}
      </span>
    );
  }

  // List item value
  const listMatch = codePart.match(/^(\s*)(-\s+)(.*)$/);
  if (listMatch) {
    const [, indent, dash, val] = listMatch;
    return (
      <span key={lineIdx}>
        {indent}
        <span className="text-fuchsia-400">{dash}</span>
        {renderYamlValue(val)}
        {commentPart && <span className="text-slate-500 italic">{commentPart}</span>}
        {'\n'}
      </span>
    );
  }

  return (
    <span key={lineIdx} className="text-slate-200">
      {codePart}
      {commentPart && <span className="text-slate-500 italic">{commentPart}</span>}
      {'\n'}
    </span>
  );
}

function renderYamlValue(val: string): React.ReactNode {
  if (!val) return null;
  const trimmed = val.trim();
  if (/^(true|false|yes|no|null|~)$/i.test(trimmed)) {
    return <span className="text-amber-300">{val}</span>;
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return <span className="text-violet-300">{val}</span>;
  }
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return <span className="text-emerald-300">{val}</span>;
  }
  return <span className="text-slate-100">{val}</span>;
}

const YamlEditor: React.FC<YamlEditorProps> = ({
  value,
  onChange,
  readOnly = false,
  heightClass = 'h-72',
}) => {
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => (value || '').split('\n'), [value]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = target.scrollTop;
      preRef.current.scrollLeft = target.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = target.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = value.slice(0, start) + '  ' + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div
      dir="ltr"
      className={`relative flex overflow-hidden rounded-xl border border-white/15 bg-slate-950 font-mono text-xs leading-6 ${heightClass}`}
    >
      {/* Line numbers gutter */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-10 shrink-0 select-none overflow-hidden border-r border-white/10 bg-slate-900/70 py-3 pe-2 text-right text-[11px] text-slate-500"
      >
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>

      {/* Synchronized Highlight Backdrop + Transparent Textarea */}
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-3 font-mono text-xs leading-6"
        >
          {lines.map((ln, idx) => renderYamlLine(ln, idx))}
        </pre>
        <textarea
          value={value}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onChange={(e) => onChange(e.target.value)}
          className="relative z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-xs leading-6 text-transparent caret-cyan-300 outline-none selection:bg-cyan-500/30"
        />
      </div>
    </div>
  );
};

export default YamlEditor;