import type {
  JobDescription,
  JobDescriptionListItem,
  Resume,
  ScoreResult,
  Paginated,
  UploadResult,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (init?.body && !(init.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new ApiError(res.status, data?.message ?? `Request failed: ${res.status}`);
  }
  return data as T;
}

async function downloadFile(path: string, filename: string): Promise<void> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new ApiError(res.status, `Download failed: ${res.status}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const fetcher = <T>(path: string) => request<T>(path);

export const api = {
  // Job Descriptions
  listJds: () =>
    request<{ success: true } & Paginated<JobDescriptionListItem>>("/jds"),
  getJd: (id: string) =>
    request<{ success: true; data: JobDescription }>(`/jds/${id}`),
  createJd: (body: {
    title: string;
    content: string;
    requiredSkills?: string[];
    minExperience?: number;
    education?: string;
  }) =>
    request<{ success: true; data: JobDescription }>("/jds", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  uploadJd: (file: File, title?: string) => {
    const fd = new FormData();
    fd.append("file", file);
    if (title) fd.append("title", title);
    return request<{ success: true; data: JobDescription }>("/jds/upload", {
      method: "POST",
      body: fd,
    });
  },
  updateJd: (
    id: string,
    body: {
      title?: string;
      content?: string;
      requiredSkills?: string[];
      minExperience?: number | null;
      education?: string | null;
    }
  ) =>
    request<{ success: true; data: JobDescription }>(`/jds/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteJd: (id: string) =>
    request<{ success: true; id: string }>(`/jds/${id}`, { method: "DELETE" }),

  // Resumes
  listResumes: (page = 1, limit = 50, search?: string) => {
    const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) qs.set("search", search);
    return request<{ success: true } & Paginated<Resume>>(`/resumes?${qs}`);
  },
  uploadResumes: (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("resumes", f));
    return request<{
      success: true;
      message: string;
      results: UploadResult[];
    }>("/resumes", { method: "POST", body: fd });
  },
  updateResume: (
    id: string,
    body: { candidateName?: string | null; email?: string | null; phone?: string | null }
  ) =>
    request<{ success: true; data: Resume }>(`/resumes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteResume: (id: string) =>
    request<{ success: true; id: string }>(`/resumes/${id}`, { method: "DELETE" }),

  // Analysis
  analyze: (jdId: string, body: { resumeIds?: string[]; rescore?: boolean } = {}) =>
    request<{
      success: true;
      analyzed: number;
      skipped: number;
      errors: { resumeId: string; error: string }[];
    }>(`/analysis/${jdId}`, { method: "POST", body: JSON.stringify(body) }),
  getResults: (
    jdId: string,
    opts: { sortBy?: "score" | "rank" | "createdAt"; order?: "asc" | "desc"; search?: string } = {}
  ) => {
    const qs = new URLSearchParams({
      sortBy: opts.sortBy ?? "score",
      order: opts.order ?? "desc",
    });
    if (opts.search) qs.set("search", opts.search);
    return request<{
      success: true;
      jd: { id: string; title: string };
      items: ScoreResult[];
      total: number;
    }>(`/analysis/${jdId}/results?${qs}`);
  },
  getScoreResult: (id: string) =>
    request<{ success: true; data: ScoreResult }>(`/analysis/results/${id}`),
  updateScoreResult: (
    id: string,
    body: {
      score?: number;
      summary?: string | null;
      matchingSkills?: string[];
      missingSkills?: string[];
    }
  ) =>
    request<{ success: true; data: ScoreResult }>(`/analysis/results/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteScoreResult: (id: string) =>
    request<{ success: true; id: string }>(`/analysis/results/${id}`, {
      method: "DELETE",
    }),
  downloadResultsCsv: (jdId: string) =>
    downloadFile(`/analysis/${jdId}/export?format=csv`, `results-${jdId}.csv`),
};

export { ApiError };
