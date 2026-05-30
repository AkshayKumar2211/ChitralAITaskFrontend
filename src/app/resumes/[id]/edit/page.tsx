"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { api, fetcher } from "@/lib/api";
import type { Resume } from "@/lib/types";
import { Button } from "@/components/Button";

type ResumeResp = { success: true; data: Resume & { rawText: string } };

export default function EditResumePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading } = useSWR<ResumeResp>(`/resumes/${id}`, fetcher);

  const [candidateName, setCandidateName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    const r = data.data;
    setCandidateName(r.candidateName ?? "");
    setEmail(r.email ?? "");
    setPhone(r.phone ?? "");
  }, [data]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.updateResume(id, {
        candidateName: candidateName.trim() || null,
        email: email.trim() || null,
        phone: phone.trim() || null,
      });
      router.push("/resumes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (!data) return <p className="text-sm text-red-700">Resume not found.</p>;

  const resume = data.data;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Edit candidate details</h1>
      <p className="text-sm text-neutral-500">
        Correct extracted name, email, or phone. The resume file itself stays unchanged.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-5 rounded-lg border border-neutral-200 bg-white p-6">
        <Field label="Candidate name">
          <input
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Phone">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input"
          />
        </Field>

        <div className="rounded-md bg-neutral-50 p-3 text-xs text-neutral-600">
          <p className="font-medium text-neutral-700">Original file</p>
          <a
            href={resume.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-neutral-900 hover:underline"
          >
            View {resume.fileType} →
          </a>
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
