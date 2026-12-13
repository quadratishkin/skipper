import type { MentorApplicationDraft } from "../types/mentorApplication";

export const MENTOR_APPLICATIONS_MOCK: MentorApplicationDraft[] = [
  {
    id: 1,
    industry: "Аналитик данных",
    birthDate: "1994-03-15",
    skills: ["SQL", "Python", "Pandas", "Power BI", "Статистика"],
    workExperiences: [
      {
        id: "experience-1",
        company: "Ozon",
        position: "Senior Product Analyst",
        startDate: "2021-03",
        endDate: "",
        isCurrentJob: true,
        experience:
          "Отвечаю за аналитику продуктовых команд: воронки, retention и эксперименты. Развиваю self-service-аналитику и помогаю продуктовым менеджерам формулировать гипотезы.",
      },
      {
        id: "experience-2",
        company: "Skyeng",
        position: "Product Analyst",
        startDate: "2018-06",
        endDate: "2021-02",
        isCurrentJob: false,
        experience:
          "Запуск регулярной отчётности по ключевым продуктам, проведение A/B-тестов и исследование пользовательских сценариев вместе с UX-командой.",
      },
    ],
    fileName: "resume.pdf",
  },
  {
    id: 2,
    industry: "Бэкенд-разработчик",
    birthDate: "1992-11-08",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "Redis"],
    workExperiences: [
      {
        id: "experience-1",
        company: "Яндекс",
        position: "Senior Backend Developer",
        startDate: "2020-02",
        endDate: "",
        isCurrentJob: true,
        experience:
          "Разрабатываю сервисы на Python, проектирую API и слежу за устойчивостью высоконагруженных систем.",
      },
      {
        id: "experience-2",
        company: "VK",
        position: "Backend Developer",
        startDate: "2017-04",
        endDate: "2020-01",
        isCurrentJob: false,
        experience:
          "Поддерживал внутренние сервисы, оптимизировал работу с PostgreSQL и внедрял CI/CD.",
      },
    ],
  },
  {
    id: 3,
    industry: "UI/UX-дизайнер",
    birthDate: "1996-07-21",
    skills: [
      "Figma",
      "Пользовательские интервью и опросы",
      "Прототипирование",
      "Дизайн-системы",
    ],
    workExperiences: [
      {
        id: "experience-1",
        company: "Тинькофф",
        position: "Product Designer",
        startDate: "2022-01",
        endDate: "",
        isCurrentJob: true,
        experience:
          "Проектирую интерфейсы для внутренних продуктов, развиваю дизайн-систему и провожу пользовательские исследования.",
      },
      {
        id: "experience-2",
        company: "Freelance",
        position: "UI/UX Designer",
        startDate: "2019-05",
        endDate: "2021-12",
        isCurrentJob: false,
        experience:
          "Создавал прототипы и визуальные концепции для стартапов и малого бизнеса.",
      },
    ],
  },
  {
    id: 4,
    industry: "Специалист по машинному обучению и Data Science",
    birthDate: "1993-05-30",
    skills: [
      "Python",
      "TensorFlow",
      "Большие языковые модели (LLM)",
      "Обработка естественного языка (NLP)",
      "SQL",
    ],
    workExperiences: [
      {
        id: "experience-1",
        company: "Сбер",
        position: "ML Engineer",
        startDate: "2021-09",
        endDate: "",
        isCurrentJob: true,
        experience:
          "Разрабатываю и внедряю ML-модели для текстовых данных, отвечаю за качество и мониторинг в продакшене.",
      },
      {
        id: "experience-2",
        company: "Яндекс",
        position: "Data Scientist",
        startDate: "2018-08",
        endDate: "2021-08",
        isCurrentJob: false,
        experience:
          "Занимался исследованием данных, построением моделей и подготовкой аналитических отчётов для продуктовых команд.",
      },
    ],
  },
];

export const addMockMentorApplicationDraft = (
  draft: MentorApplicationDraft,
): void => {
  MENTOR_APPLICATIONS_MOCK.push(draft);
};

export const getMentorApplicationById = (
  id?: string,
): MentorApplicationDraft | null =>
  MENTOR_APPLICATIONS_MOCK.find(
    (application) => String(application.id) === id,
  ) ?? null;
