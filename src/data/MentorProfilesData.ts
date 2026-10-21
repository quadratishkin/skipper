import type {
  PublicProfile,
  PublicProfileReference,
} from "../api/profile";
import type { IMentor } from "../pages/CatalogPage/types";

const COMPANIES = ["Яндекс", "Ozon", "Сбер", "Тинькофф", "VK", "Skyeng"];

const HELP_TOPICS = [
  "Карьерный рост",
  "Подготовка к собеседованию",
  "Разбор рабочих задач",
];

const toReferences = (values: string[]): PublicProfileReference[] =>
  values.map((name, index) => ({
    id: index + 1,
    name,
  }));

export const getMentorPublicProfile = (mentor: IMentor): PublicProfile => {
  const numericId = Number(mentor.id);
  const seed = Number.isFinite(numericId) ? numericId : 1;
  const fullName = `${mentor.firstName} ${mentor.lastName}`;
  const primaryRole = mentor.industries[0] ?? "Ментор Skipper";
  const secondaryRole = mentor.industries[1] ?? primaryRole;
  const company = COMPANIES[(seed - 1) % COMPANIES.length];
  const previousCompany = COMPANIES[(seed + 2) % COMPANIES.length];
  const skills = mentor.skills.slice(0, 3);
  const lastSeenDay = String(10 + (seed % 9)).padStart(2, "0");

  const about = `${fullName} — ${primaryRole}. Работаю над реальными задачами, развиваю профессиональную экспертизу и делюсь практическим опытом с коллегами.`;

  const helpDescription =
    skills.length > 0
      ? `Помогаю с **${skills.join("**, **")}**. Разбираю реальные кейсы и подсказываю, какие шаги помогут продвинуться в профессии.`
      : "Помогаю разобраться в карьерных целях и составить понятный план развития.";

  return {
    id: seed,
    name: mentor.firstName,
    last_name: mentor.lastName,
    avatar_url: mentor.avatar ?? null,
    is_online: seed % 4 !== 0,
    last_seen_at: `2026-10-${lastSeenDay}T12:30:00Z`,
    mentor_profile: {
      headline: primaryRole,
      about,
      help_description: helpDescription,
      skills: toReferences(mentor.skills),
      help_topics: toReferences(HELP_TOPICS),
      industries: toReferences(mentor.industries),
      work_experience: [
        {
          company_name: company,
          position: primaryRole,
          start_date: "2021-03",
          end_date: null,
          description: `Текущая роль: ${primaryRole}. Развиваю экспертизу в ${mentor.skills
            .slice(0, 2)
            .join(" и ")} и помогаю команде решать практические задачи.`,
        },
        {
          company_name: previousCompany,
          position: secondaryRole,
          start_date: "2018-06",
          end_date: "2021-02",
          description: `Предыдущий опыт в роли ${secondaryRole}: работа над продуктовыми задачами, развитие профессиональных навыков и наставничество внутри команды.`,
        },
      ],
      accepting_new_clients: true,
      stats: {
        completed_sessions_count: mentor.completedWorks,
        reviews_count: 6,
        rating_average: mentor.rating,
      },
      services: [
        {
          id: seed * 10 + 1,
          title: "Карьерная консультация",
          description: `Разберём карьерные цели, текущие навыки и составим план развития в направлении «${primaryRole}».`,
          sessions_count: 1,
          session_duration_minutes: 60,
          price_amount: 150000,
          currency: "RUB",
          is_active: true,
        },
        {
          id: seed * 10 + 2,
          title: "Разбор резюме и портфолио",
          description:
            "Посмотрю резюме и проекты, подскажу, что усилить перед откликом на вакансии.",
          sessions_count: 1,
          session_duration_minutes: 45,
          price_amount: 100000,
          currency: "RUB",
          is_active: true,
        },
      ],
    },
  };
};
