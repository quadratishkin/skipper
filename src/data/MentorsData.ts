import type { IMentor } from "../pages/CatalogPage/types";

const MENTORS_TOTAL = 90;
const NAMES_BATCH_SIZE = 12;

const FEMALE_FIRST_NAMES = [
  "Мария",
  "Анна",
  "Екатерина",
  "Ольга",
  "Ирина",
  "Наталья",
  "Татьяна",
  "Светлана",
  "Юлия",
  "Елена",
  "Дарья",
  "Ксения",
];

const FEMALE_LAST_NAMES = [
  "Морозова",
  "Новикова",
  "Егорова",
  "Павлова",
  "Козлова",
  "Степанова",
  "Николаева",
  "Орлова",
  "Андреева",
  "Макарова",
  "Захарова",
  "Белова",
];

const MALE_FIRST_NAMES = [
  "Алексей",
  "Дмитрий",
  "Игорь",
  "Сергей",
  "Павел",
  "Андрей",
  "Михаил",
  "Владимир",
  "Николай",
  "Артём",
  "Максим",
  "Иван",
];

const MALE_LAST_NAMES = [
  "Морозов",
  "Новиков",
  "Егоров",
  "Павлов",
  "Козлов",
  "Степанов",
  "Николаев",
  "Орлов",
  "Андреев",
  "Макаров",
  "Захаров",
  "Белов",
];

// Базовые мок-менторы
const BASE_MENTORS: IMentor[] = [
  {
    id: "1",
    firstName: "Мария",
    lastName: "Кузнецова",
    rating: 5.0,
    completedWorks: 42,
    industries: ["Продуктовый менеджер", "Аналитик"],
    skills: [
      "Product Strategy",
      "Unit Economics",
      "Discovery",
      "Analytics",
      "Roadmap",
      "OKR",
      "Customer Development",
      "A/B тесты",
    ],
  },
  {
    id: "2",
    firstName: "Алексей",
    lastName: "Смирнов",
    rating: 4.8,
    completedWorks: 31,
    industries: ["Фронтенд программист", "Fullstack-разработчик"],
    skills: [
      "React",
      "TypeScript",
      "Redux",
      "Next.js",
      "Vue.js",
      "Node.js",
      "Jest",
      "Webpack",
      "Sass",
    ],
  },
  {
    id: "3",
    firstName: "Анна",
    lastName: "Петрова",
    rating: 4.9,
    completedWorks: 27,
    industries: ["Аналитик баз данных", "Data Engineer", "BI-аналитик"],
    skills: ["ERP", "OLTP", "SQL", "PostgreSQL", "ETL", "Power BI"],
  },
  {
    id: "4",
    firstName: "Дмитрий",
    lastName: "Волков",
    rating: 4.7,
    completedWorks: 18,
    industries: ["Backend-разработчик", "Архитектор ПО"],
    skills: ["Node.js", "NestJS", "Express", "MongoDB", "Redis", "Docker"],
  },
  {
    id: "5",
    firstName: "Екатерина",
    lastName: "Соколова",
    rating: 5.0,
    completedWorks: 56,
    industries: ["UX/UI-дизайнер", "Продуктовый дизайнер"],
    skills: ["Figma", "User Research", "Prototyping", "Design Systems"],
  },
  {
    id: "6",
    firstName: "Игорь",
    lastName: "Лебедев",
    rating: 4.6,
    completedWorks: 12,
    industries: ["DevOps-инженер", "Системный администратор"],
    skills: ["Docker", "Kubernetes", "CI/CD", "Terraform", "Ansible"],
  },
];

const getGeneratedName = (index: number, isFemale: boolean) => {
  const firstNames = isFemale ? FEMALE_FIRST_NAMES : MALE_FIRST_NAMES;
  const lastNames = isFemale ? FEMALE_LAST_NAMES : MALE_LAST_NAMES;
  const batchOffset = Math.floor(index / NAMES_BATCH_SIZE) * 3;

  return {
    firstName: firstNames[index % NAMES_BATCH_SIZE],
    lastName: lastNames[(index + batchOffset) % NAMES_BATCH_SIZE],
  };
};

// Дополнительные менторы
const GENERATED_MENTORS: IMentor[] = Array.from(
  { length: MENTORS_TOTAL - BASE_MENTORS.length },
  (_, index) => {
    const profile = BASE_MENTORS[index % BASE_MENTORS.length];
    const isFemale = index % 2 === 0;
    const { firstName, lastName } = getGeneratedName(
      Math.floor(index / 2) + 3,
      isFemale,
    );

    return {
      id: String(BASE_MENTORS.length + index + 1),
      firstName,
      lastName,
      rating: Number((4.2 + ((index * 7) % 9) * 0.1).toFixed(1)),
      completedWorks: 5 + ((index * 13) % 145),
      industries: [...profile.industries],
      skills: [...profile.skills],
    };
  },
);

// Мок-данные менторов (потом с бэка)
export const MENTORS_DATA: IMentor[] = [
  ...BASE_MENTORS,
  ...GENERATED_MENTORS,
];
