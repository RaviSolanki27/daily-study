interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  accent: string;
}

export default function ProgressBar({ label, value, max, accent }: ProgressBarProps) {
  const ratio = Math.min(100, Math.round((value / max) * 100));

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/75 p-4 text-sm text-slate-200 shadow-inner shadow-black/10 dark:bg-slate-900/95">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="font-medium text-slate-200">{label}</span>
        <span className="text-xs text-slate-400">{ratio}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-800/90">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${accent}`}
          style={{ width: `${ratio}%` }}
        />
      </div>
      <p className="mt-3 text-xs text-slate-400">{value} / {max} points</p>
    </div>
  );
}
