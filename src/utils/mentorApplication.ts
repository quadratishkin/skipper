import type { MentorApplication } from "../api/mentorApplications";
import type { MentorApplicationFormState } from "../types/mentorApplication";

export const toMentorApplicationFormState = (
  application: MentorApplication,
): MentorApplicationFormState => ({
  industry: application.industry.name,
  birthDate: application.date_of_birth ?? undefined,
  skills: application.skills.map(({ name }) => name),
  generalExperience: application.applicant_comment ?? "",
  workExperiences: application.work_experience.map((item, index) => ({
    id: `experience-${index + 1}`,
    company: item.company_name,
    position: item.position,
    startDate: item.start_date,
    endDate: item.end_date ?? "",
    isCurrentJob: item.end_date === null,
    experience: item.description ?? "",
  })),
});
