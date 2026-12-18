'use client';

export function formatMonthLabel(ym: string): string {
  const [yearStr, monthStr] = ym.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return ym;
  const date = new Date(Date.UTC(year, month - 1, 1));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getScoreTone(score: number): {
  badge: string;
  bar: string;
  text: string;
  label: string;
} {
  if (score >= 4.4) {
    return {
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      bar: 'bg-emerald-500',
      text: 'text-emerald-700',
      label: 'Exemplary',
    };
  }
  if (score >= 3.5) {
    return {
      badge: 'bg-sky-50 text-sky-700 border-sky-200',
      bar: 'bg-sky-500',
      text: 'text-sky-700',
      label: 'Strong',
    };
  }
  if (score >= 2.8) {
    return {
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      bar: 'bg-amber-500',
      text: 'text-amber-700',
      label: 'Developing',
    };
  }
  return {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-rose-500',
    text: 'text-rose-700',
    label: 'Needs Support',
  };
}

export function ScorePill({ score }: { score: number }) {
  const tone = getScoreTone(score);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${tone.badge}`}
    >
      {score.toFixed(1)}
      <span className="font-sans font-normal opacity-75">/ 5</span>
    </span>
  );
}
