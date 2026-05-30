export type FileType = "PDF" | "DOC" | "DOCX";
export type JdSource = "MANUAL" | "UPLOAD";

export interface JobDescription {
  id: string;
  title: string;
  content: string;
  requiredSkills: string[];
  minExperience: number | null;
  education: string | null;
  source: JdSource;
  fileUrl: string | null;
  createdAt: string;
}

export interface JobDescriptionListItem {
  id: string;
  title: string;
  source: JdSource;
  requiredSkills: string[];
  minExperience: number | null;
  education: string | null;
  createdAt: string;
  _count: { scores: number };
}

export interface Resume {
  id: string;
  candidateName: string | null;
  email: string | null;
  phone: string | null;
  fileUrl: string;
  fileType: FileType;
  fileSizeBytes: number | null;
  createdAt: string;
}

export interface ScoreResult {
  id: string;
  score: number;
  skillsScore: number | null;
  experienceScore: number | null;
  educationScore: number | null;
  keywordScore: number | null;
  matchingSkills: string[];
  missingSkills: string[];
  summary: string | null;
  rank: number | null;
  createdAt: string;
  resume: {
    id: string;
    candidateName: string | null;
    email: string | null;
    phone: string | null;
    fileUrl: string;
    fileType: FileType;
  };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface UploadResult {
  file: string;
  ok: boolean;
  resume?: Resume;
  error?: string;
}
