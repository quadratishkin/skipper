import { useEffect, useRef, useState } from "react";
import { RiArrowUpLine, RiFilterLine, RiSearchLine } from "react-icons/ri";
import { useSearchParams } from "react-router";

import "./CatalogPage.scss";
import { FilterGroup } from "../../components/FilterGroup/FilterGroup";
import { FiltersModal } from "../../components/FiltersModal/FiltersModal";
import { MatchModeSelect } from "../../components/MatchModeSelect/MatchModeSelect";
import type { MatchMode } from "../../components/MatchModeSelect/types";
import { MentorCard } from "../../components/MentorCard/MentorCard";
import { SortSelect } from "../../components/SortSelect/SortSelect";
import type { SortOption } from "../../components/SortSelect/types";
import { TitleElem } from "../../components/textElem/Title/TitleElem";
import { MENTORS_DATA } from "../../data/MentorsData";

// Мок-данные фильтров (потом с бэка)
const FILTER_GROUPS = [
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

const MENTORS_PAGE_SIZE = 30;
const LOAD_MORE_DELAY = 500;
const SCROLL_TOP_THRESHOLD = 400;

export const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("query") ?? "";

  // Выбранные фильтры восстанавливаются из URL при возврате на страницу
  const [selectedFilters, setSelectedFilters] = useState<string[]>(() => {
    const skills = searchParams.get("skills");
    return skills ? skills.split(",").filter(Boolean) : [];
  });

  // Видимость фильтров на мобильных (на десктопе панель всегда видна)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Поиск по имени и фамилии
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // Условие совпадения навыков: любой из выбранных или все сразу
  const [matchMode, setMatchMode] = useState<MatchMode>(() =>
    searchParams.get("match") === "all" ? "all" : "any",
  );

  // Сортировка: по умолчанию по количеству выполненных работ
  const [sortBy, setSortBy] = useState<SortOption>(() =>
    searchParams.get("sort") === "rating" ? "rating" : "works",
  );

  // Сколько карточек показано; следующие порции подгружаются при скролле
  const [visibleMentorsCount, setVisibleMentorsCount] =
    useState(MENTORS_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isScrollTopVisible, setIsScrollTopVisible] = useState(
    () => window.scrollY > SCROLL_TOP_THRESHOLD,
  );
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const loadMoreTimeoutRef = useRef<number | null>(null);

  // Сохраняем состояние каталога в URL, чтобы оно переживало переходы
  useEffect(() => {
    const params = new URLSearchParams();

    if (searchQuery.trim()) params.set("query", searchQuery);
    if (selectedFilters.length > 0) {
      params.set("skills", selectedFilters.join(","));
    }
    if (matchMode === "all") params.set("match", "all");
    if (sortBy === "rating") params.set("sort", "rating");

    setSearchParams(params, { replace: true });
  }, [searchQuery, selectedFilters, matchMode, sortBy, setSearchParams]);

  // Показываем кнопку возврата наверх после прокрутки каталога
  useEffect(() => {
    const handleScroll = () => {
      setIsScrollTopVisible(window.scrollY > SCROLL_TOP_THRESHOLD);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleToggleFilters = () => setIsFiltersOpen((prev) => !prev);
  const handleCloseFilters = () => setIsFiltersOpen(false);
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetPagination = () => {
    if (loadMoreTimeoutRef.current !== null) {
      window.clearTimeout(loadMoreTimeoutRef.current);
      loadMoreTimeoutRef.current = null;
    }

    setIsLoadingMore(false);
    setVisibleMentorsCount(MENTORS_PAGE_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPagination();
  };

  const handleFiltersChange = (filters: string[]) => {
    setSelectedFilters(filters);
    resetPagination();
  };

  const handleMatchModeChange = (mode: MatchMode) => {
    if (mode === matchMode) return;

    setMatchMode(mode);
    resetPagination();
  };

  const handleSortChange = (option: SortOption) => {
    if (option === sortBy) return;

    setSortBy(option);
    resetPagination();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const selectedSkillLabels = Array.from(
    new Set(
      FILTER_GROUPS.flatMap((group) => group.options)
        .filter((option) => selectedFilters.includes(option.value))
        .map((option) => option.label.toLowerCase()),
    ),
  );

  const filteredMentors = MENTORS_DATA.filter((mentor) => {
    const fullName = `${mentor.firstName} ${mentor.lastName}`.toLowerCase();

    if (normalizedQuery && !fullName.includes(normalizedQuery)) return false;

    if (selectedSkillLabels.length === 0) return true;

    const mentorSkills = new Set(
      mentor.skills.map((skill) => skill.toLowerCase()),
    );

    return matchMode === "all"
      ? selectedSkillLabels.every((label) => mentorSkills.has(label))
      : selectedSkillLabels.some((label) => mentorSkills.has(label));
  });

  const sortedMentors = [...filteredMentors].sort((first, second) => {
    if (sortBy === "rating") {
      return (
        second.rating - first.rating ||
        second.completedWorks - first.completedWorks
      );
    }

    return (
      second.completedWorks - first.completedWorks ||
      second.rating - first.rating
    );
  });

  const visibleMentors = sortedMentors.slice(0, visibleMentorsCount);
  const hasMoreMentors = visibleMentorsCount < sortedMentors.length;

  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current !== null) {
        window.clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  // Подгружаем следующую порцию, когда пользователь доскроллил до низа
  useEffect(() => {
    if (!hasMoreMentors || isLoadingMore) return;

    const sentinel = loadMoreRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;

        setIsLoadingMore(true);

        // Имитация загрузки порции с бэка
        loadMoreTimeoutRef.current = window.setTimeout(() => {
          setVisibleMentorsCount((currentCount) =>
            Math.min(currentCount + MENTORS_PAGE_SIZE, sortedMentors.length),
          );
          setIsLoadingMore(false);
          loadMoreTimeoutRef.current = null;
        }, LOAD_MORE_DELAY);
      },
      { rootMargin: "0px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMoreMentors, isLoadingMore, sortedMentors.length]);

  const filterGroups = FILTER_GROUPS.map((group) => (
    <FilterGroup
      key={group.title}
      title={group.title}
      options={group.options}
      selected={selectedFilters}
      onChange={handleFiltersChange}
    />
  ));

  const filtersContent = (
    <>
      <MatchModeSelect value={matchMode} onChange={handleMatchModeChange} />
      {filterGroups}
    </>
  );

  return (
    <section className="catalog">
      <div className="container">
        <div className="catalog__wrapper">
          <aside className="catalog__filters">
            <TitleElem
              level={2}
              fontWeight={700}
              className="catalog__filters-title"
            >
              Параметры поиска
            </TitleElem>

            {filtersContent}
          </aside>

          <div className="catalog__content">
            <div className="catalog__content-header">
              <TitleElem
                level={1}
                fontWeight={700}
                className="catalog__content-title"
              >
                Каталог менторов
              </TitleElem>
            </div>

            <div className="catalog__search-row">
              <div className="catalog__search">
                <RiSearchLine
                  className="catalog__search-icon"
                  size={20}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="catalog__search-input"
                  placeholder="Поиск по имени или фамилии"
                  aria-label="Поиск по имени или фамилии"
                  value={searchQuery}
                  onChange={(event) => handleSearchChange(event.target.value)}
                />
              </div>

              <button
                type="button"
                className="catalog__filters-toggle"
                onClick={handleToggleFilters}
                aria-label={
                  isFiltersOpen ? "Скрыть фильтры" : "Показать фильтры"
                }
                aria-expanded={isFiltersOpen}
                aria-controls="filters-modal"
              >
                <RiFilterLine size={24} />
              </button>

              <div className="catalog__sort catalog__sort--desktop">
                <SortSelect value={sortBy} onChange={handleSortChange} />
              </div>

              <div className="catalog__sort catalog__sort--mobile">
                <SortSelect
                  value={sortBy}
                  onChange={handleSortChange}
                  isCompact
                />
              </div>
            </div>

            {sortedMentors.length > 0 ? (
              <>
                <div className="catalog__cards">
                  {visibleMentors.map((mentor) => (
                    <MentorCard key={mentor.id} mentor={mentor} />
                  ))}
                </div>

                {hasMoreMentors && (
                  <div
                    ref={loadMoreRef}
                    className="catalog__load-more"
                    role="status"
                  >
                    {isLoadingMore && (
                      <>
                        <span
                          className="catalog__spinner"
                          aria-hidden="true"
                        />
                        <span>Загрузка...</span>
                      </>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="catalog__empty">Ничего не найдено</p>
            )}
          </div>
        </div>
      </div>

      <FiltersModal
        isOpen={isFiltersOpen}
        onClose={handleCloseFilters}
        title="Параметры поиска"
      >
        {filtersContent}
      </FiltersModal>

      <button
        type="button"
        className={`catalog__scroll-top${
          isScrollTopVisible ? " catalog__scroll-top--visible" : ""
        }`}
        onClick={handleScrollToTop}
        aria-label="Вернуться наверх"
      >
        <RiArrowUpLine size={24} aria-hidden="true" />
      </button>
    </section>
  );
};
