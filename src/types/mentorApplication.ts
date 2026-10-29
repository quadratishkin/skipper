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
  workExperiences: WorkExperienceValues[];
  fileName?: string;
};
