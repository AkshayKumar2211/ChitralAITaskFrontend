"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { api, fetcher } from "@/lib/api";
import type { JobDescription } from "@/lib/types";
import { Button } from "@/components/Button";

type JdResp = { success: true; data: JobDescription };

export default function EditJdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading } = useSWR<JdResp>(`/jds/${id}`, fetcher);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [skills, setSkills] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [education, setEducation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    const jd = data.data;
    setTitle(jd.title);
    setContent(jd.content);
    setSkills(jd.requiredSkills.join(", "));
    setMinExperience(jd.minExperience?.toString() ?? "");
    setEducation(jd.education ?? "");
  }, [data]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.updateJd(id, {
        title,
        content,
        requiredSkills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        minExperience: minExperience ? Number(minExperience) : null,
        education: education || null,
      });
      router.push(`/analyze/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (!data) return <p className="text-sm text-red-700">JD not found.</p>;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Edit job description</h1>
      <p className="text-sm text-neutral-500">Update the role details below.</p>

      <form onSubmit={submit} className="mt-6 space-y-5 rounded-lg border border-neutral-200 bg-white p-6">
        <Field label="Title">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="input"
          />
        </Field>
        <Field label="Job description">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={8}
            className="input font-mono text-sm"
          />
        </Field>
        <Field label="Required skills (comma-separated)">
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="input"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Min. experience (years)">
            <input
              type="number"
              min={0}
              value={minExperience}
              onChange={(e) => setMinExperience(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Education">
            <input
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              className="input"
            />
          </Field>
        </div>

        {error && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-neutral-700">{label}</span>
      {children}
    </label>
  );
}
