import type { PublicProfileReference, PublicProfileSkill } from "../profile";

export type MentorApplicationStatus =
  "new" | "pending" | "approved" | "rejected";

export type MentorApplicationWorkExperience = {
  company_name: string;
  position: string;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

export type MentorApplicationDetailsPayload = {
  industry_id: number;
  skill_ids: number[];
  date_of_birth: string;
  applicant_comment?: string;
  work_experience: MentorApplicationWorkExperience[];
};

export type CreateMentorApplicationPayload = MentorApplicationDetailsPayload;

export type MentorApplicationIndustry = PublicProfileReference;
export type MentorApplicationSkill = PublicProfileSkill;

export type MentorApplicationAttachment = {
  id: number;
  filename: string;
  content_type: string;
  size_bytes: number;
  /** Только для моков: data-url вместо запроса presigned-ссылки. */
  download_url?: string;
};

export type UpdateMentorApplicationPayload = MentorApplicationDetailsPayload & {
  remove_attachment_ids?: number[];
};

export type MentorApplication = {
  id: number;
  user_id: number;
  industry: MentorApplicationIndustry;
  skills: MentorApplicationSkill[];
  work_experience: MentorApplicationWorkExperience[];
  attachments: MentorApplicationAttachment[];
  status: MentorApplicationStatus;
  date_of_birth?: string | null;
  applicant_comment?: string | null;
  comment?: string | null;
  reviewer_id?: number | null;
  created_at: string;
  reviewed_at?: string | null;
};

export type AdminMentorApplicationAuthor = {
  id: number;
  name: string;
  last_name: string;
  avatar_url: string | null;
};

export type AdminMentorApplicationCard = {
  id: number;
  author: AdminMentorApplicationAuthor;
  industry: MentorApplicationIndustry;
  skills: MentorApplicationSkill[];
  status: MentorApplicationStatus;
  reviewer_id: number | null;
  created_at: string;
  reviewed_at: string | null;
};
