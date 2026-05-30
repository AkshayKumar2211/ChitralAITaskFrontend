"use client";

import { use, useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { api, fetcher } from "@/lib/api";
import type { JobDescription, ScoreResult } from "@/lib/types";
import { Button } from "@/components/Button";
import { ScoreBadge } from "@/components/ScoreBadge";
import { EmptyState } from "@/components/EmptyState";

type JdResp = { success: true; data: JobDescription };
type ResultsResp = {
  success: true;
  jd: { id: string; title: string };
  items: ScoreResult[];
  total: number;
};

type SortKey = "score" | "rank" | "createdAt";

export default function AnalyzePage({
  params,
}: {
  params: Promise<{ jdId: string }>;
}) {
  const { jdId } = use(params);
  const [sortBy, setSortBy] = useState<SortKey>("score");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [search, setSearch] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analyzeMsg, setAnalyzeMsg] = useState<string | null>(null);

  const { data: jdResp } = useSWR<JdResp>(`/jds/${jdId}`, fetcher);
  const resultsKey = `/analysis/${jdId}/results?sortBy=${sortBy}&order=${order}${
    search ? `&search=${encodeURIComponent(search)}` : ""
  }`;
  const { data: results, mutate, isLoading } = useSWR<ResultsResp>(resultsKey, fetcher);

  const jd = jdResp?.data;

  async function runAnalysis(rescore: boolean) {
    setAnalyzing(true);
    setError(null);
    setAnalyzeMsg(null);
    try {
      const res = await api.analyze(jdId, { rescore });
      setAnalyzeMsg(
        `Analyzed ${res.analyzed}, skipped ${res.skipped}${
          res.errors.length ? `, ${res.errors.length} errors` : ""
        }`
      );
      mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleDeleteScore(scoreId: string) {
    if (!confirm("Remove this candidate from the leaderboard? Ranks will be recalculated.")) return;
    try {
      await api.deleteScoreResult(scoreId);
      mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  function toggleSort(key: SortKey) {
    if (sortBy === key) {
      setOrder(order === "desc" ? "asc" : "desc");
    } else {
      setSortBy(key);
      setOrder("desc");
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/jds" className="text-sm text-neutral-500 hover:text-neutral-900">
            ← All JDs
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {jd?.title ?? "Loading…"}
          </h1>
          {jd && (
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-neutral-600">
              {jd.requiredSkills.slice(0, 6).map((s) => (
                <span key={s} className="rounded-full bg-neutral-100 px-2 py-0.5">
                  {s}
                </span>
              ))}
              {jd.minExperience != null && (
                <span className="rounded-full bg-neutral-100 px-2 py-0.5">
                  {jd.minExperience}+ years
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => runAnalysis(false)} disabled={analyzing}>
            {analyzing ? "Analyzing…" : "Run analysis"}
          </Button>
          <Button variant="secondary" onClick={() => runAnalysis(true)} disabled={analyzing}>
            Re-score all
          </Button>
          <Button variant="secondary" onClick={() => api.downloadResultsCsv(jdId)}>
            Export CSV
          </Button>
        </div>
      </div>

      {jd && (
        <details className="mb-6 rounded-lg border border-neutral-200 bg-white p-4 text-sm">
          <summary className="cursor-pointer font-medium text-neutral-700">
            View JD content
          </summary>
          <pre className="mt-3 whitespace-pre-wrap text-xs text-neutral-700">{jd.content}</pre>
        </details>
      )}

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {analyzeMsg && (
        <p className="mb-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">
          {analyzeMsg}
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search candidate…"
          className="w-72 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-500"
        />
        <p className="text-xs text-neutral-500">
          {results ? `${results.total} candidates ranked` : ""}
        </p>
      </div>

      {isLoading && <p className="text-sm text-neutral-500">Loading…</p>}

      {results && results.items.length === 0 && (
        <EmptyState
          title="No scored candidates yet"
          description="Upload resumes and run analysis to see results."
          action={
            <Link href="/resumes">
              <Button variant="secondary">Upload resumes</Button>
            </Link>
          }
        />
      )}

      {results && results.items.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <Th onClick={() => toggleSort("rank")} active={sortBy === "rank"} order={order}>
                  Rank
                </Th>
                <Th onClick={() => toggleSort("score")} active={sortBy === "score"} order={order}>
                  Score
                </Th>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Matching skills</th>
                <th className="px-4 py-3">Missing skills</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3 text-right">Resume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {results.items.map((r) => (
                <tr key={r.id} className="align-top hover:bg-neutral-50">
                  <td className="px-4 py-3 font-semibold text-neutral-900">
                    #{r.rank ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <ScoreBadge score={r.score} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{r.resume.candidateName ?? "—"}</div>
                    <div className="text-xs text-neutral-500">
                      {r.resume.email ?? ""}
                      {r.resume.phone ? ` · ${r.resume.phone}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-700">
                    <SkillList items={r.matchingSkills} tone="emerald" />
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-700">
                    <SkillList items={r.missingSkills} tone="red" />
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600 max-w-xs">
                    {r.summary ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <a
                        href={r.resume.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs hover:bg-neutral-50"
                      >
                        View
                      </a>
                      <button
                        onClick={() => handleDeleteScore(r.id)}
                        className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-500 hover:bg-red-50 hover:text-red-700"
                        title="Remove from leaderboard"
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({
  children,
  onClick,
  active,
  order,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  order: "asc" | "desc";
}) {
  return (
    <th
      className="cursor-pointer select-none px-4 py-3 hover:bg-neutral-100"
      onClick={onClick}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {active && <span className="text-neutral-400">{order === "desc" ? "↓" : "↑"}</span>}
      </span>
    </th>
  );
}

function SkillList({ items, tone }: { items: string[]; tone: "emerald" | "red" }) {
  if (items.length === 0) return <span className="text-neutral-400">—</span>;
  const cls =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : "bg-red-50 text-red-700 border-red-100";
  return (
    <div className="flex flex-wrap gap-1">
      {items.slice(0, 6).map((s) => (
        <span key={s} className={`rounded border px-1.5 py-0.5 text-[11px] ${cls}`}>
          {s}
        </span>
      ))}
      {items.length > 6 && (
        <span className="text-[11px] text-neutral-500">+{items.length - 6}</span>
      )}
    </div>
  );
}
