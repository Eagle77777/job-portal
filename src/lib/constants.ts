export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
export const WORK_MODES = ["On-site", "Hybrid", "Remote"] as const;
export const EXPERIENCE_LEVELS = [
  "Fresher",
  "1–3 years",
  "3–6 years",
  "6+ years",
] as const;
export const CATEGORIES = [
  "Engineering",
  "Design",
  "Data & Analytics",
  "Product",
  "Marketing",
  "Sales",
  "Operations",
  "Finance",
  "Human Resources",
  "Customer Support",
] as const;

export const APPLICATION_STATUSES = [
  "Submitted",
  "Reviewed",
  "Shortlisted",
  "Interview",
  "Offered",
  "Rejected",
] as const;

export const RESUME_MAX_BYTES = 2 * 1024 * 1024;
export const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

export const PAGE_SIZE = 10;
