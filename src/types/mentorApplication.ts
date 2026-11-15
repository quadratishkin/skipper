export type WorkExperienceValues = {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrentJob: boolean;
  experience: string;
};

export type MentorApplicationDraft = {
  id: number;
  industry: string;
  birthDate: string;
  skills: string[];
  generalExperience?: string;
  workExperiences: WorkExperienceValues[];
  fileName?: string;
};

export type MentorApplicationFormState = {
  industry: string;
  birthDate?: string;
  skills: string[];
  generalExperience?: string;
  workExperiences: WorkExperienceValues[];
};
