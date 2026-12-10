import type { PublicProfileSkill } from "../profile";
import type {
  AdminMentorApplicationCard,
  MentorApplication,
  MentorApplicationStatus,
} from "./types";

const isMentorApplicationStatus = (
  value: unknown,
): value is MentorApplicationStatus =>
  value === "new" ||
  value === "pending" ||
  value === "approved" ||
  value === "rejected";

type MentorApplicationsResponse = {
  items: MentorApplication[];
};

type AdminMentorApplicationCardsResponse = {
  items: AdminMentorApplicationCard[];
};

export const isMentorApplicationsResponse = (
  value: unknown,
): value is MentorApplicationsResponse => {
  if (typeof value !== "object" || value === null) return false;

  return Array.isArray((value as Partial<MentorApplicationsResponse>).items);
};

export const isMentorApplication = (
  value: unknown,
): value is MentorApplication => {
  if (typeof value !== "object" || value === null) return false;

  const application = value as Partial<MentorApplication>;

  return (
    typeof application.id === "number" &&
    typeof application.user_id === "number" &&
    (application.date_of_birth === null ||
      application.date_of_birth === undefined ||
      typeof application.date_of_birth === "string") &&
    typeof application.industry === "object" &&
    application.industry !== null &&
    typeof application.industry.id === "number" &&
    typeof application.industry.name === "string" &&
    Array.isArray(application.skills) &&
    application.skills.every(
      (skill) =>
        typeof skill === "object" &&
        skill !== null &&
        typeof skill.id === "number" &&
        typeof skill.name === "string",
    ) &&
    Array.isArray(application.work_experience) &&
    application.work_experience.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.company_name === "string" &&
        typeof item.position === "string" &&
        typeof item.start_date === "string",
    ) &&
    Array.isArray(application.attachments) &&
    application.attachments.every(
      (attachment) =>
        typeof attachment === "object" &&
        attachment !== null &&
        typeof attachment.id === "number" &&
        typeof attachment.filename === "string" &&
        typeof attachment.content_type === "string" &&
        typeof attachment.size_bytes === "number" &&
        (attachment.download_url === undefined ||
          typeof attachment.download_url === "string"),
    ) &&
    (application.applicant_comment === null ||
      application.applicant_comment === undefined ||
      typeof application.applicant_comment === "string") &&
    (application.comment === null ||
      application.comment === undefined ||
      typeof application.comment === "string") &&
    (application.reviewer_id === null ||
      application.reviewer_id === undefined ||
      typeof application.reviewer_id === "number") &&
    isMentorApplicationStatus(application.status) &&
    typeof application.created_at === "string" &&
    (application.reviewed_at === null ||
      application.reviewed_at === undefined ||
      typeof application.reviewed_at === "string")
  );
};

const isAdminMentorApplicationCard = (
  value: unknown,
): value is AdminMentorApplicationCard => {
  if (typeof value !== "object" || value === null) return false;

  const card = value as Partial<AdminMentorApplicationCard>;

  return (
    typeof card.id === "number" &&
    typeof card.author === "object" &&
    card.author !== null &&
    typeof card.author.id === "number" &&
    typeof card.author.name === "string" &&
    typeof card.author.last_name === "string" &&
    (card.author.avatar_url === null ||
      typeof card.author.avatar_url === "string") &&
    typeof card.industry === "object" &&
    card.industry !== null &&
    typeof card.industry.id === "number" &&
    typeof card.industry.name === "string" &&
    Array.isArray(card.skills) &&
    card.skills.every(
      (skill: PublicProfileSkill | undefined) =>
        typeof skill === "object" &&
        skill !== null &&
        typeof skill.id === "number" &&
        typeof skill.name === "string" &&
        Array.isArray(skill.synonyms),
    ) &&
    isMentorApplicationStatus(card.status) &&
    (card.reviewer_id === null || typeof card.reviewer_id === "number") &&
    typeof card.created_at === "string" &&
    (card.reviewed_at === null || typeof card.reviewed_at === "string")
  );
};

export const isAdminMentorApplicationCardsResponse = (
  value: unknown,
): value is AdminMentorApplicationCardsResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<AdminMentorApplicationCardsResponse>;

  return (
    Array.isArray(data.items) && data.items.every(isAdminMentorApplicationCard)
  );
};
