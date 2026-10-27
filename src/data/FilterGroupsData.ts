export interface FilterGroupData {
  title: string;
  options: Array<{ value: string; label: string }>;
}

// Мок-данные фильтров (потом с бэка)
export const FILTER_GROUPS: FilterGroupData[] = [
  {
    title: "BACKEND И БАЗЫ ДАННЫХ",
    options: [
      { value: "nodejs", label: "Node.js" },
      { value: "nestjs", label: "NestJS" },
      { value: "express", label: "Express" },
      { value: "postgresql", label: "PostgreSQL" },
      { value: "sql", label: "SQL" },
      { value: "oltp", label: "OLTP" },
      { value: "mongodb", label: "MongoDB" },
      { value: "redis", label: "Redis" },
    ],
  },
  {
    title: "WEB-РАЗРАБОТКА",
    options: [
      { value: "react", label: "React" },
      { value: "typescript", label: "TypeScript" },
      { value: "nextjs", label: "Next.js" },
      { value: "vuejs", label: "Vue.js" },
      { value: "redux", label: "Redux" },
      { value: "jest", label: "Jest" },
      { value: "webpack", label: "Webpack" },
      { value: "sass", label: "Sass" },
    ],
  },
  {
    title: "ДАННЫЕ И АНАЛИТИКА",
    options: [
      { value: "erp", label: "ERP" },
      { value: "etl", label: "ETL" },
      { value: "power-bi", label: "Power BI" },
      { value: "analytics", label: "Analytics" },
      { value: "ab-tests", label: "A/B тесты" },
    ],
  },
  {
    title: "ДИЗАЙН",
    options: [
      { value: "figma", label: "Figma" },
      { value: "user-research", label: "User Research" },
      { value: "prototyping", label: "Prototyping" },
      { value: "design-systems", label: "Design Systems" },
    ],
  },
  {
    title: "ИНФРАСТРУКТУРА",
    options: [
      { value: "docker", label: "Docker" },
      { value: "kubernetes", label: "Kubernetes" },
      { value: "ci-cd", label: "CI/CD" },
      { value: "terraform", label: "Terraform" },
      { value: "ansible", label: "Ansible" },
    ],
  },
  {
    title: "ПРОДУКТ И УПРАВЛЕНИЕ",
    options: [
      { value: "product-strategy", label: "Product Strategy" },
      { value: "unit-economics", label: "Unit Economics" },
      { value: "discovery", label: "Discovery" },
      { value: "roadmap", label: "Roadmap" },
      { value: "okr", label: "OKR" },
      { value: "customer-development", label: "Customer Development" },
    ],
  },
];

// Пять основных направлений в сайдбаре. Остальные доступны в модалке.
export const TOP_FILTER_GROUPS = FILTER_GROUPS.slice(0, 5);
