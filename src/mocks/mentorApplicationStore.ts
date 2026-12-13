import { MOCK_CURRENT_USER_ID } from "./config";
import { MENTOR_APPLICATIONS_MOCK } from "./mentorApplications";
import { PROFILE_MENTOR_REQUESTS } from "./profileData";
import type {
  AdminMentorApplicationAuthor,
  AdminMentorApplicationCard,
  CreateMentorApplicationPayload,
  MentorApplication,
  MentorApplicationAttachment,
  MentorApplicationSkill,
  MentorApplicationStatus,
  MentorApplicationWorkExperience,
  UpdateMentorApplicationPayload,
} from "../api/mentorApplications";
import { INDUSTRIES } from "../data/industries";
import { SKILLS } from "../data/skills";

type MockMentorApplication = MentorApplication & {
  author: AdminMentorApplicationAuthor;
};

const MOCK_AUTHORS: AdminMentorApplicationAuthor[] = [
  {
    id: 12,
    name: "Анна",
    last_name: "Смирнова",
    avatar_url: null,
  },
  {
    id: 13,
    name: "Михаил",
    last_name: "Орлов",
    avatar_url: null,
  },
  {
    id: 14,
    name: "Екатерина",
    last_name: "Волкова",
    avatar_url: null,
  },
  {
    id: 15,
    name: "Дмитрий",
    last_name: "Кузнецов",
    avatar_url: null,
  },
  {
    id: MOCK_CURRENT_USER_ID,
    name: "Иван",
    last_name: "Иванов",
    avatar_url: null,
  },
];

const MOCK_CREATED_AT = [
  "2026-11-25T09:15:00.000Z",
  "2026-11-20T12:40:00.000Z",
  "2026-11-14T16:25:00.000Z",
  "2026-10-28T10:05:00.000Z",
];

const MOCK_APPLICANT_COMMENTS = [
  "Хочу помогать начинающим аналитикам и делиться практикой работы с продуктовыми метриками.",
  "Много лет работаю в backend-разработке, готов разбирать реальные задачи и готовить к собеседованиям.",
  "Хочу менторить дизайнеров и помогать им строить сильные портфолио.",
  "Готов делиться опытом в ML и Data Science, разбирать учебные и рабочие кейсы.",
];

const CURRENT_AUTHOR =
  MOCK_AUTHORS.find((author) => author.id === MOCK_CURRENT_USER_ID) ??
  MOCK_AUTHORS[0];

const industryByName = new Map(
  INDUSTRIES.map((industry) => [industry.name, industry]),
);
const skillByName = new Map(SKILLS.map((skill) => [skill.name, skill]));

const toWorkExperience = (
  item: (typeof MENTOR_APPLICATIONS_MOCK)[number]["workExperiences"][number],
): MentorApplicationWorkExperience => ({
  company_name: item.company,
  position: item.position,
  start_date: item.startDate,
  end_date: item.isCurrentJob ? null : item.endDate || null,
  description: item.experience || null,
});

const toSkills = (
  names: string[],
  industryName: string,
  applicationIndex: number,
): MentorApplicationSkill[] =>
  names.map((name, skillIndex) => {
    const skill = skillByName.get(name);

    return {
      id: skill?.id ?? 10_000 + applicationIndex * 100 + skillIndex,
      name,
      industry: industryName,
      synonyms: [],
    };
  });

const createSeedApplication = (index: number): MockMentorApplication => {
  const draft = MENTOR_APPLICATIONS_MOCK[index];
  const request = PROFILE_MENTOR_REQUESTS.find((item) => item.id === draft.id);
  const status: MentorApplicationStatus = request?.status ?? "new";
  const isDecided = status === "approved" || status === "rejected";
  const industry = industryByName.get(draft.industry);
  const author = MOCK_AUTHORS[index] ?? CURRENT_AUTHOR;

  return {
    id: draft.id,
    user_id: author.id,
    author,
    date_of_birth: draft.birthDate || null,
    industry: {
      id: industry?.id ?? index + 1,
      name: draft.industry,
    },
    skills: toSkills(draft.skills, draft.industry, index),
    work_experience: draft.workExperiences.map(toWorkExperience),
    attachments: draft.fileName
      ? [
          {
            id: index + 1,
            filename: draft.fileName,
            content_type: "text/plain",
            size_bytes: 18,
            download_url: `data:text/plain;charset=utf-8,${encodeURIComponent(
              `Демо-документ заявки №${draft.id}`,
            )}`,
          },
        ]
      : [],
    status,
    applicant_comment:
      request?.applicantComment ??
      draft.generalExperience ??
      MOCK_APPLICANT_COMMENTS[index] ??
      null,
    comment: request?.adminComment ?? null,
    reviewer_id: status === "new" ? null : MOCK_CURRENT_USER_ID,
    created_at: MOCK_CREATED_AT[index] ?? MOCK_CREATED_AT[0],
    reviewed_at: isDecided ? "2026-11-26T11:30:00.000Z" : null,
  };
};

const applications: MockMentorApplication[] = MENTOR_APPLICATIONS_MOCK.map(
  (_, index) => createSeedApplication(index),
);

let nextApplicationId =
  Math.max(
    0,
    ...PROFILE_MENTOR_REQUESTS.map((request) => request.id),
    ...MENTOR_APPLICATIONS_MOCK.map((draft) => draft.id),
  ) + 1;

let nextAttachmentId =
  Math.max(
    0,
    ...applications.flatMap((application) =>
      application.attachments.map((attachment) => attachment.id),
    ),
  ) + 1;

const cloneApplication = (
  application: MockMentorApplication,
): MentorApplication => ({
  ...application,
  industry: { ...application.industry },
  skills: application.skills.map((skill) => ({
    ...skill,
    synonyms: [...skill.synonyms],
  })),
  work_experience: application.work_experience.map((item) => ({ ...item })),
  attachments: application.attachments.map((item) => ({ ...item })),
});

const createAttachment = (file: File): MentorApplicationAttachment => ({
  id: nextAttachmentId++,
  filename: file.name,
  content_type: file.type || "application/octet-stream",
  size_bytes: file.size,
  download_url:
    typeof URL.createObjectURL === "function"
      ? URL.createObjectURL(file)
      : undefined,
});

const applyPayload = (
  application: MockMentorApplication,
  payload: UpdateMentorApplicationPayload,
): void => {
  const industry = INDUSTRIES.find((item) => item.id === payload.industry_id);

  application.industry = {
    id: payload.industry_id,
    name: industry?.name ?? application.industry.name,
  };
  application.skills = payload.skill_ids.flatMap((skillId) => {
    const skill = SKILLS.find((item) => item.id === skillId);

    return skill
      ? [
          {
            id: skill.id,
            name: skill.name,
            industry: application.industry.name,
            synonyms: [],
          },
        ]
      : [];
  });
  application.date_of_birth = payload.date_of_birth;
  application.applicant_comment = payload.applicant_comment?.trim() || null;
  application.work_experience = payload.work_experience.map((item) => ({
    company_name: item.company_name,
    position: item.position,
    start_date: item.start_date,
    end_date: item.end_date ?? null,
    description: item.description ?? null,
  }));
};

export const getMockMentorApplications = (): MentorApplication[] =>
  applications.map(cloneApplication);

export const getMockMentorApplication = (
  id: number,
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  return application ? cloneApplication(application) : null;
};

export const createMockMentorApplication = (
  payload: CreateMentorApplicationPayload,
  files: File[],
): MentorApplication => {
  const application: MockMentorApplication = {
    id: nextApplicationId++,
    user_id: CURRENT_AUTHOR.id,
    author: { ...CURRENT_AUTHOR },
    date_of_birth: payload.date_of_birth || null,
    industry: {
      id: payload.industry_id,
      name:
        INDUSTRIES.find((item) => item.id === payload.industry_id)?.name ??
        "Без отрасли",
    },
    skills: [],
    work_experience: [],
    attachments: files.map(createAttachment),
    status: "new",
    applicant_comment: payload.applicant_comment?.trim() || null,
    comment: null,
    reviewer_id: null,
    created_at: new Date().toISOString(),
    reviewed_at: null,
  };

  applyPayload(application, payload);
  applications.push(application);

  return cloneApplication(application);
};

export const updateMockMentorApplication = (
  id: number,
  payload: UpdateMentorApplicationPayload,
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  if (!application) return null;

  applyPayload(application, payload);

  return cloneApplication(application);
};

export const addMockMentorApplicationAttachments = (
  id: number,
  files: File[],
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  if (!application) return null;

  application.attachments.push(...files.map(createAttachment));

  return cloneApplication(application);
};

export const removeMockMentorApplicationAttachments = (
  id: number,
  attachmentIds: number[],
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  if (!application) return null;

  application.attachments = application.attachments.filter(
    (attachment) => !attachmentIds.includes(attachment.id),
  );

  return cloneApplication(application);
};

export const deleteMockMentorApplication = (id: number): boolean => {
  const index = applications.findIndex((item) => item.id === id);

  if (index === -1) return false;

  applications.splice(index, 1);
  return true;
};

const toCard = (
  application: MockMentorApplication,
): AdminMentorApplicationCard => ({
  id: application.id,
  author: { ...application.author },
  industry: { ...application.industry },
  skills: application.skills.map((skill) => ({
    ...skill,
    synonyms: [...skill.synonyms],
  })),
  status: application.status,
  reviewer_id: application.reviewer_id ?? null,
  created_at: application.created_at,
  reviewed_at: application.reviewed_at ?? null,
});

export const getMockAdminMentorApplications =
  (): AdminMentorApplicationCard[] => applications.map(toCard);

export const getMockAdminMentorApplication = (
  id: number,
): MentorApplication | null => getMockMentorApplication(id);

export const startMockMentorApplicationReview = (
  id: number,
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  if (!application) return null;
  if (application.status === "pending") {
    return cloneApplication(application);
  }
  if (application.status !== "new") return null;

  application.status = "pending";
  application.reviewer_id = MOCK_CURRENT_USER_ID;

  return cloneApplication(application);
};

export const approveMockMentorApplication = (
  id: number,
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  if (!application) return null;
  if (application.status === "approved") {
    return cloneApplication(application);
  }
  if (application.status !== "pending") return null;

  application.status = "approved";
  application.reviewer_id = MOCK_CURRENT_USER_ID;
  application.reviewed_at = new Date().toISOString();

  return cloneApplication(application);
};

export const rejectMockMentorApplication = (
  id: number,
  comment: string,
): MentorApplication | null => {
  const application = applications.find((item) => item.id === id);

  if (!application) return null;
  if (application.status === "rejected") {
    return cloneApplication(application);
  }
  if (application.status !== "pending" || !comment.trim()) return null;

  application.status = "rejected";
  application.comment = comment.trim();
  application.reviewer_id = MOCK_CURRENT_USER_ID;
  application.reviewed_at = new Date().toISOString();

  return cloneApplication(application);
};
