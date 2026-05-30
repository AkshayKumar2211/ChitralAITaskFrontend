"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { api, fetcher } from "@/lib/api";
import type { Paginated, Resume, UploadResult } from "@/lib/types";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";

type Resp = { success: true } & Paginated<Resume>;

export default function ResumesPage() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState<UploadResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // simple debounce
  if (search !== debounced) {
    setTimeout(() => setDebounced(search), 250);
  }

  const key = `/resumes?page=1&limit=50${debounced ? `&search=${encodeURIComponent(debounced)}` : ""}`;
  const { data, mutate, isLoading } = useSWR<Resp>(key, fetcher);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploadResults(null);
    setUploading(true);
    try {
      const res = await api.uploadResumes(Array.from(files));
      setUploadResults(res.results);
      mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this resume? All scores for it will be removed.")) return;
    await api.deleteResume(id);
    mutate();
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Resumes</h1>
        <p className="text-sm text-neutral-500">
          Upload candidate resumes. We&apos;ll extract text and metadata.
        </p>
      </div>

      <div className="mb-6 rounded-lg border border-dashed border-neutral-300 bg-white p-6 text-center">
        <p className="text-sm font-medium text-neutral-900">Upload resumes</p>
        <p className="mt-1 text-xs text-neutral-500">PDF or DOCX, up to 10 MB each. Multiple files allowed.</p>
        <label className="mt-3 inline-flex cursor-pointer">
          <input
            type="file"
            multiple
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => handleUpload(e.target.files)}
            disabled={uploading}
            className="hidden"
          />
          <span className="inline-flex items-center justify-center gap-1.5 rounded-md bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800">
            {uploading ? "Uploading…" : "Choose files"}
          </span>
        </label>
      </div>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {uploadResults && (
        <div className="mb-6 rounded-md border border-neutral-200 bg-white p-4">
          <p className="mb-2 text-sm font-medium">Upload results</p>
          <ul className="space-y-1 text-sm">
            {uploadResults.map((r, i) => (
              <li key={i} className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${r.ok ? "bg-emerald-500" : "bg-red-500"}`}
                />
                <span className="font-medium">{r.file}</span>
                {r.ok ? (
                  <span className="text-neutral-500">
                    → {r.resume?.candidateName ?? "Unknown candidate"}
                  </span>
                ) : (
                  <span className="text-red-600">{r.error}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or resume text…"
          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-500"
        />
      </div>

      {isLoading && <p className="text-sm text-neutral-500">Loading…</p>}

      {data && data.items.length === 0 && (
        <EmptyState title="No resumes yet" description="Upload PDFs or DOCXs to get started." />
      )}

      {data && data.items.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Uploaded</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {data.items.map((r) => (
                <tr key={r.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-medium">{r.candidateName ?? "—"}</td>
                  <td className="px-4 py-3 text-neutral-600">{r.email ?? "—"}</td>
                  <td className="px-4 py-3 text-neutral-600">{r.phone ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                      {r.fileType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <a
                        href={r.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-50"
                      >
                        View
                      </a>
                      <Link href={`/resumes/${r.id}/edit`}>
                        <Button variant="ghost">Edit</Button>
                      </Link>
                      <Button variant="ghost" onClick={() => handleDelete(r.id)}>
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
