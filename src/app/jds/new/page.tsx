"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/Button";

type Mode = "manual" | "upload";

export default function NewJdPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("manual");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [skills, setSkills] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [education, setEducation] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "manual") {
        const res = await api.createJd({
          title,
          content,
          requiredSkills: skills.split(",").map((s) => s.trim()).filter(Boolean),
          minExperience: minExperience ? Number(minExperience) : undefined,
          education: education || undefined,
        });
        router.push(`/analyze/${res.data.id}`);
      } else {
        if (!file) throw new Error("Please select a file");
        const res = await api.uploadJd(file, title || undefined);
        router.push(`/analyze/${res.data.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">New job description</h1>
      <p className="text-sm text-neutral-500">
        Enter the JD manually or upload a PDF/DOCX.
      </p>

      <div className="mt-6 inline-flex rounded-md bg-neutral-100 p-1 text-sm">
        {(["manual", "upload"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === m
                ? "bg-white shadow-sm text-neutral-900"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {m === "manual" ? "Manual entry" : "Upload file"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-5 rounded-lg border border-neutral-200 bg-white p-6">
        <Field label="Title">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required={mode === "manual"}
            placeholder="Senior Backend Engineer"
            className="input"
          />
        </Field>

        {mode === "manual" ? (
          <>
            <Field label="Job description">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={8}
                placeholder="Describe the role, responsibilities, and requirements…"
                className="input font-mono text-sm"
              />
            </Field>
            <Field label="Required skills (comma-separated)">
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Node.js, PostgreSQL, AWS, REST APIs"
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
                  placeholder="5"
                  className="input"
                />
              </Field>
              <Field label="Education">
                <input
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="B.S. Computer Science or equivalent"
                  className="input"
                />
              </Field>
            </div>
          </>
        ) : (
          <Field label="JD file (PDF or DOCX)">
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
              className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-neutral-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-neutral-800"
            />
          </Field>
        )}

        {error && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Create JD"}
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
