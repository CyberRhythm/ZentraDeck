import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { resolveGroupIcon } from './ServerGroupPicker';
import { localizeGroupName } from './issue29I18n';

interface ServerGroupHeaderProps {
  variant: 'glass' | 'atelier' | 'bento' | 'cockpit';
  label: string;
  language?: string;
  onlineCount: number;
  totalCount: number;
  collapsed: boolean;
  onToggle: () => void;
  title?: string;
}

const ServerGroupHeader: React.FC<ServerGroupHeaderProps> = ({
  variant,
  label,
  language,
  onlineCount,
  totalCount,
  collapsed,
  onToggle,
  title,
}) => {
  const Chevron = collapsed ? ChevronRight : ChevronDown;
  const { Icon: GroupIcon, colorClass } = resolveGroupIcon(label);
  const displayLabel = language ? localizeGroupName(label, language) : label;

  if (variant === 'atelier') {
    return (
      <button
        type="button"
        onClick={onToggle}
        title={title}
        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#78716c] transition hover:bg-[#ebe7df] hover:text-[#1c1917]"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Chevron className="h-3 w-3 shrink-0" />
          <GroupIcon className="h-3 w-3 shrink-0 opacity-80" />
          <span className="truncate">{displayLabel}</span>
        </span>
        <span className="shrink-0 rounded bg-[#e6e2d9] px-1.5 py-0.5 font-mono text-[9px] text-[#57534e]">
          {onlineCount}/{totalCount}
        </span>
      </button>
    );
  }

  if (variant === 'bento') {
    return (
      <button
        type="button"
        onClick={onToggle}
        title={title}
        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 transition hover:bg-white/[0.06] hover:text-zinc-200"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Chevron className="h-3 w-3 shrink-0 text-lime-400" />
          <GroupIcon className={`h-3 w-3 shrink-0 ${colorClass}`} />
          <span className="truncate">{displayLabel}</span>
        </span>
        <span className="shrink-0 rounded-full bg-white/[0.08] px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">
          {onlineCount}/{totalCount}
        </span>
      </button>
    );
  }

  if (variant === 'cockpit') {
    return (
      <button
        type="button"
        onClick={onToggle}
        title={title}
        className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-e border-[#232730] px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
          collapsed
            ? 'bg-[#14171f] text-amber-400/90 hover:bg-[#1a1e28]'
            : 'bg-[#0e1015] text-zinc-400 hover:bg-[#15181e] hover:text-zinc-200'
        }`}
      >
        <Chevron className="h-3 w-3 shrink-0" />
        <GroupIcon className={`h-3 w-3 shrink-0 ${colorClass}`} />
        <span className="max-w-[110px] truncate">{displayLabel}</span>
        <span className="bg-[#1b1f27] px-1 py-0.5 text-[9px] text-zinc-300">
          {onlineCount}/{totalCount}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      title={title}
      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-200"
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <Chevron className="h-3.5 w-3.5 shrink-0 text-cyan-400/80" />
        <GroupIcon className={`h-3 w-3 shrink-0 ${colorClass}`} />
        <span className="truncate">{displayLabel}</span>
      </span>
      <span className="shrink-0 rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-300">
        {onlineCount}/{totalCount}
      </span>
    </button>
  );
};

export default ServerGroupHeader;