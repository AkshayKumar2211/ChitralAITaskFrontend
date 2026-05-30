"use client";

import Link from "next/link";
import useSWR from "swr";
import { api, fetcher } from "@/lib/api";
import type { JobDescriptionListItem, Paginated } from "@/lib/types";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";

type Resp = { success: true } & Paginated<JobDescriptionListItem>;

export default function JdListPage() {
  const { data, error, isLoading, mutate } = useSWR<Resp>("/jds", fetcher);

  async function handleDelete(id: string) {
    if (!confirm("Delete this job description? Associated scores will also be removed.")) return;
    await api.deleteJd(id);
    mutate();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Job Descriptions</h1>
          <p className="text-sm text-neutral-500">
            Define roles and analyze resumes against them.
          </p>
        </div>
        <Link href="/jds/new">
          <Button>+ New JD</Button>
        </Link>
      </div>

      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          Failed to load: {error.message}
        </p>
      )}

      {isLoading && <p className="text-sm text-neutral-500">Loading…</p>}

      {data && data.items.length === 0 && (
        <EmptyState
          title="No job descriptions yet"
          description="Create your first JD to start screening resumes."
          action={
            <Link href="/jds/new">
              <Button>+ Create JD</Button>
            </Link>
          }
        />
      )}

      {data && data.items.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Required skills</th>
                <th className="px-4 py-3">Min exp.</th>
                <th className="px-4 py-3">Scored</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {data.items.map((jd) => (
                <tr key={jd.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-medium">{jd.title}</td>
                  <td className="px-4 py-3 text-neutral-600">{jd.source}</td>
                  <td className="px-4 py-3 text-neutral-600">
                    {jd.requiredSkills.slice(0, 3).join(", ") || "—"}
                    {jd.requiredSkills.length > 3 && ` +${jd.requiredSkills.length - 3}`}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {jd.minExperience != null ? `${jd.minExperience}y` : "—"}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{jd._count.scores}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/analyze/${jd.id}`}>
                        <Button variant="secondary">Analyze</Button>
                      </Link>
                      <Link href={`/jds/${jd.id}/edit`}>
                        <Button variant="ghost">Edit</Button>
                      </Link>
                      <Button variant="ghost" onClick={() => handleDelete(jd.id)}>
                        Delete
                      </Button>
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
