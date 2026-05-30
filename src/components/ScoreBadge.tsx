interface Props {
  score: number;
}

export function ScoreBadge({ score }: Props) {
  const color =
    score >= 80
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : score >= 60
      ? "bg-amber-100 text-amber-800 border-amber-200"
      : "bg-red-100 text-red-800 border-red-200";

  return (
    <span
      className={`inline-flex min-w-[3rem] items-center justify-center rounded-md border px-2 py-1 text-sm font-semibold tabular-nums ${color}`}
    >
      {score}
    </span>
  );
}
