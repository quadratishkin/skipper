import { MOCK_CURRENT_USER_ID } from "./config";
import { MENTOR_APPLICATIONS_MOCK } from "./mentorApplications";
import { PROFILE_MENTOR_REQUESTS } from "./profileData";
import type {
  AdminMentorApplicationCard,
  MentorApplication,
  MentorApplicationStatus,
  MentorApplicationWorkExperience,
} from "../api/mentorApplications";

const MOCK_AUTHORS = [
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

const toWorkExperience = (
  item: (typeof MENTOR_APPLICATIONS_MOCK)[number]["workExperiences"][number],
): MentorApplicationWorkExperience => ({
  company_name: item.company,
  position: item.position,
  start_date: item.startDate,
  end_date: item.isCurrentJob ? null : item.endDate || null,
  description: item.experience || null,
});

const createMockApplications = (): MentorApplication[] =>
  MENTOR_APPLICATIONS_MOCK.map((draft, index) => {
    const request = PROFILE_MENTOR_REQUESTS.find(
      (item) => item.id === draft.id,
    );
    const status: MentorApplicationStatus = request?.status ?? "new";
    const isDecided = status === "approved" || status === "rejected";

    return {
      id: draft.id,
      user_id: MOCK_AUTHORS[index]?.id ?? 12,
      date_of_birth: draft.birthDate || null,
      industry: {
        id: index + 1,
        name: draft.industry,
      },
      skills: draft.skills.map((name, skillIndex) => ({
        id: index * 100 + skillIndex + 1,
        name,
        industry: draft.industry,
        synonyms: [],
      })),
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
        draft.generalExperience ?? MOCK_APPLICANT_COMMENTS[index] ?? null,
      comment: request?.adminComment ?? null,
      reviewer_id: status === "new" ? null : MOCK_CURRENT_USER_ID,
      created_at: MOCK_CREATED_AT[index] ?? MOCK_CREATED_AT[0],
      reviewed_at: isDecided ? "2026-11-26T11:30:00.000Z" : null,
    };
  });

const mockApplications = createMockApplications();

const cloneApplication = (
  application: MentorApplication,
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

const toCard = (application: MentorApplication): AdminMentorApplicationCard => {
  const author =
    MOCK_AUTHORS.find((item) => item.id === application.user_id) ??
    MOCK_AUTHORS[0];

  return {
    id: application.id,
    author,
    industry: { ...application.industry },
    skills: application.skills.map((skill) => ({
      ...skill,
      synonyms: [...skill.synonyms],
    })),
    status: application.status,
    reviewer_id: application.reviewer_id ?? null,
    created_at: application.created_at,
    reviewed_at: application.reviewed_at ?? null,
  };
};

export const getMockAdminMentorApplications =
  (): AdminMentorApplicationCard[] => mockApplications.map(toCard);

export const getMockAdminMentorApplication = (
  id: number,
): MentorApplication | null => {
  const application = mockApplications.find((item) => item.id === id);

  return application ? cloneApplication(application) : null;
};

export const startMockMentorApplicationReview = (
  id: number,
): MentorApplication | null => {
  const application = mockApplications.find((item) => item.id === id);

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
  const application = mockApplications.find((item) => item.id === id);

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
  const application = mockApplications.find((item) => item.id === id);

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
