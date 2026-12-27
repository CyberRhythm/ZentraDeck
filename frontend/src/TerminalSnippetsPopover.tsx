import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, CornerDownLeft, Play, Plus, Search, X } from 'lucide-react';
import { GetSnippets, SaveSnippet } from '../wailsjs/go/main/App';
import { main } from '../wailsjs/go/models';
import { getIssue29Strings } from './issue29I18n';

interface TerminalSnippetsPopoverProps {
  language: string;
  disabled: boolean;
  onInsert: (cmd: string) => void;
  onRun: (cmd: string) => void;
}

const TerminalSnippetsPopover: React.FC<TerminalSnippetsPopoverProps> = ({
  language,
  disabled,
  onInsert,
  onRun,
}) => {
  const s = getIssue29Strings(language);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snippets, setSnippets] = useState<main.CommandSnippet[]>([]);
  const [query, setQuery] = useState('');

  // Quick-add form
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCommand, setNewCommand] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const loadSnippets = async () => {
    setLoading(true);
    try {
      const list = await GetSnippets();
      setSnippets(Array.isArray(list) ? list : []);
    } catch {
      setSnippets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void loadSnippets();
    setTimeout(() => searchRef.current?.focus(), 40);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (ev: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return snippets;
    return snippets.filter(
      (item) =>
        (item.title || '').toLowerCase().includes(q) ||
        (item.command || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
    );
  }, [snippets, query]);

  const handleSaveQuick = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCommand.trim()) return;
    setSaving(true);
    try {
      const payload = main.CommandSnippet.createFrom({
        id: '',
        title: newTitle.trim(),
        command: newCommand.trim(),
        category: newCategory.trim() || 'Custom',
        description: '',
      });
      const res = await SaveSnippet(payload);
      if (res?.success) {
        setNewTitle('');
        setNewCommand('');
        setNewCategory('');
        setAdding(false);
        await loadSnippets();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={rootRef} className="relative inline-flex">
      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition disabled:opacity-40 ${
          open
            ? 'border-indigo-400/50 bg-indigo-500/25 text-indigo-100'
            : 'border-indigo-400/30 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20'
        }`}
        title={s.snippetsTitle}
      >
        <Code2 className="h-3 w-3" />
        <span>{s.snippetsBtn}</span>
      </button>

      {open && (
        <div
          dir={language === 'fa' ? 'rtl' : 'ltr'}
          className="absolute right-0 top-full z-[100000] mt-2 w-[360px] max-w-[90vw] rounded-2xl border border-white/15 bg-slate-900/95 p-3 text-xs text-slate-200 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="flex items-center gap-1.5 font-semibold text-white">
              <Code2 className="h-3.5 w-3.5 text-indigo-400" />
              <span>{s.snippetsTitle}</span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {snippets.length}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setAdding((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                <Plus className="h-3 w-3" />
                {s.quickAddBtn}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {adding && (
            <form
              onSubmit={handleSaveQuick}
              className="mb-2.5 space-y-2 rounded-xl border border-white/10 bg-slate-950/80 p-2.5"
            >
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={s.titlePlaceholder}
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white outline-none focus:border-cyan-400/60"
              />
              <input
                type="text"
                dir="ltr"
                required
                value={newCommand}
                onChange={(e) => setNewCommand(e.target.value)}
                placeholder={s.cmdPlaceholder}
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-amber-200 outline-none focus:border-cyan-400/60"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder={s.categoryPlaceholder}
                  className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-[11px] text-white outline-none focus:border-cyan-400/60"
                />
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                >
                  {s.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-cyan-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                >
                  {s.saveBtn}
                </button>
              </div>
            </form>
          )}

          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={s.searchPlaceholder}
              className="w-full rounded-xl border border-white/10 bg-slate-950/90 py-1.5 pl-8 pr-3 text-[11px] text-white outline-none focus:border-indigo-400/60"
            />
          </div>

          <div className="max-h-64 space-y-1.5 overflow-y-auto pr-0.5">
            {loading ? (
              <div className="py-6 text-center text-[11px] text-slate-400">Loading...</div>
            ) : filtered.length === 0 ? (
              <div className="py-6 text-center text-[11px] text-slate-500">{s.noSnippets}</div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id || `${item.title}-${item.command}`}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-2 transition hover:border-indigo-400/30 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-semibold text-white">{item.title}</span>
                        {item.category && (
                          <span className="shrink-0 rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-medium text-indigo-200">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <code
                        dir="ltr"
                        className="mt-1 block truncate font-mono text-[10px] text-amber-200/90"
                        title={item.command}
                      >
                        $ {item.command}
                      </code>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onInsert(item.command);
                          setOpen(false);
                        }}
                        title={s.insertBtn}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-medium text-slate-200 transition hover:bg-white/15"
                      >
                        <CornerDownLeft className="h-3 w-3" />
                        {s.insertBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRun(item.command);
                          setOpen(false);
                        }}
                        title={s.runBtn}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2 py-1 text-[10px] font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                      >
                        <Play className="h-3 w-3" />
                        {s.runBtn}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TerminalSnippetsPopover;