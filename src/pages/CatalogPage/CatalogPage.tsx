import { useEffect, useRef, useState } from "react";
import { RiArrowUpLine, RiFilterLine, RiSearchLine } from "react-icons/ri";
import { useSearchParams } from "react-router";

import {
  getMentors,
  getMentorsErrorMessage,
  mapMentorListItem,
} from "../../api/mentors";
import "./CatalogPage.scss";
import { FilterGroup } from "../../components/FilterGroup/FilterGroup";
import { FiltersModal } from "../../components/FiltersModal/FiltersModal";
import { MatchModeSelect } from "../../components/MatchModeSelect/MatchModeSelect";
import type { MatchMode } from "../../components/MatchModeSelect/types";
import { MentorCard } from "../../components/MentorCard/MentorCard";
import { SortSelect } from "../../components/SortSelect/SortSelect";
import type { SortOption } from "../../components/SortSelect/types";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import {
  FILTER_GROUPS,
  TOP_FILTER_GROUPS,
  type FilterGroupData,
} from "../../data/FilterGroupsData";
import { MOCK_MENTORS, USE_MOCK_MENTORS } from "../../data/MentorsData";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import type { Mentor } from "../../types/mentor";

const MENTORS_PAGE_SIZE = 30;
const LOAD_MORE_DELAY = 500;
const SCROLL_TOP_THRESHOLD = 400;

export const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("query") ?? "";
  const isMobileFilters = useMediaQuery("(max-width: 768px)");

  // Выбранные фильтры восстанавливаются из URL при возврате на страницу
  const [selectedFilters, setSelectedFilters] = useState<string[]>(() => {
    const skills = searchParams.get("skills");
    return skills ? skills.split(",").filter(Boolean) : [];
  });

  // Видимость фильтров на мобильных (на десктопе панель всегда видна)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Раскрытие групп фильтров общее для сайдбара и модалки
  const [openFilterGroups, setOpenFilterGroups] = useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(FILTER_GROUPS.map((group) => [group.title, false])),
  );

  // Поиск по имени и фамилии
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // Поиск конкретного навыка внутри фильтров
  const [filterSearch, setFilterSearch] = useState("");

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
  const [mentors, setMentors] = useState<Mentor[]>(() =>
    USE_MOCK_MENTORS ? MOCK_MENTORS : [],
  );
  const [isMentorsLoading, setIsMentorsLoading] = useState(!USE_MOCK_MENTORS);
  const [mentorsError, setMentorsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isScrollTopVisible, setIsScrollTopVisible] = useState(
    () => window.scrollY > SCROLL_TOP_THRESHOLD,
  );
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const loadMoreTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadMentors = async () => {
      setMentorsError(null);

      if (USE_MOCK_MENTORS) {
        if (!isCancelled) {
          setMentors(MOCK_MENTORS);
          setVisibleMentorsCount(MENTORS_PAGE_SIZE);
          setIsMentorsLoading(false);
        }

        return;
      }

      setIsMentorsLoading(true);

      try {
        const items = await getMentors();

        if (!isCancelled) {
          setMentors(items.map(mapMentorListItem));
          setVisibleMentorsCount(MENTORS_PAGE_SIZE);
        }
      } catch (error) {
        if (!isCancelled) {
          setMentorsError(getMentorsErrorMessage(error));
        }
      } finally {
        if (!isCancelled) setIsMentorsLoading(false);
      }
    };

    loadMentors();

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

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
  const handleToggleFilterGroup = (title: string) => {
    setOpenFilterGroups((prev) => ({
      ...prev,
      [title]: !(prev[title] ?? true),
    }));
  };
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

  const handleResetFilters = () => {
    setSelectedFilters([]);
    setFilterSearch("");
    setMatchMode("any");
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

  const filteredMentors = mentors.filter((mentor) => {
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

  const normalizedFilterSearch = filterSearch.trim().toLowerCase();
  const isSearchingFilters = normalizedFilterSearch.length > 0;

  const filterGroupsByQuery = (groups: FilterGroupData[]) => {
    if (!isSearchingFilters) return groups;

    return groups
      .map((group) => ({
        ...group,
        options: group.options.filter(
          (option) =>
            option.label.toLowerCase().includes(normalizedFilterSearch) ||
            option.value.toLowerCase().includes(normalizedFilterSearch),
        ),
      }))
      .filter((group) => group.options.length > 0);
  };

  const renderFilterGroups = (groups: FilterGroupData[]) =>
    groups.map((group) => (
      <FilterGroup
        key={group.title}
        title={group.title}
        options={group.options}
        selected={selectedFilters}
        onChange={handleFiltersChange}
        isOpen={isSearchingFilters || (openFilterGroups[group.title] ?? false)}
        onToggle={() => handleToggleFilterGroup(group.title)}
      />
    ));

  const sidebarFilterGroups = filterGroupsByQuery(
    isSearchingFilters ? FILTER_GROUPS : TOP_FILTER_GROUPS,
  );
  const modalFilterGroups = filterGroupsByQuery(FILTER_GROUPS);

  const renderFiltersContent = (
    groups: FilterGroupData[],
    withActions = false,
  ) => (
    <>
      <div className="catalog__filter-search">
        <RiSearchLine
          className="catalog__filter-search-icon"
          size={18}
          aria-hidden="true"
        />
        <input
          type="search"
          className="catalog__filter-search-input"
          placeholder="Найти навык"
          aria-label="Найти навык"
          value={filterSearch}
          onChange={(event) => setFilterSearch(event.target.value)}
        />
      </div>

      <MatchModeSelect value={matchMode} onChange={handleMatchModeChange} />

      {groups.length > 0 ? (
        renderFilterGroups(groups)
      ) : (
        <DescriptionElem className="catalog__filters-empty">
          Ничего не найдено
        </DescriptionElem>
      )}

      {withActions && (
        <div className="catalog__filters-actions">
          <button
            type="button"
            className="catalog__filters-action catalog__filters-action--primary"
            onClick={() => setIsFiltersOpen(true)}
          >
            Показать все фильтры
          </button>
          <button
            type="button"
            className="catalog__filters-action"
            onClick={handleResetFilters}
          >
            Сбросить все
          </button>
        </div>
      )}
    </>
  );

  return (
    <section className="catalog">
      <div className="container">
        <div className="catalog__wrapper">
          {!isMobileFilters && (
            <aside className="catalog__filters">
              <TitleElem level={2} className="catalog__filters-title">
                Параметры поиска
              </TitleElem>

              {renderFiltersContent(sidebarFilterGroups, true)}
            </aside>
          )}

          <div className="catalog__content">
            <div className="catalog__content-header">
              <TitleElem level={1} className="catalog__content-title">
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

            {isMentorsLoading ? (
              <div className="catalog__state" role="status">
                <span className="catalog__spinner" aria-hidden="true" />
                <DescriptionElem className="catalog__empty">
                  Загрузка менторов…
                </DescriptionElem>
              </div>
            ) : mentorsError ? (
              <div className="catalog__state" role="alert">
                <DescriptionElem className="catalog__empty">
                  {mentorsError}
                </DescriptionElem>
                <button
                  type="button"
                  className="catalog__retry"
                  onClick={() => setReloadKey((current) => current + 1)}
                >
                  Повторить
                </button>
              </div>
            ) : sortedMentors.length > 0 ? (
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
                        <span className="catalog__spinner" aria-hidden="true" />
                        <span>Загрузка...</span>
                      </>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="catalog__state">
                <DescriptionElem className="catalog__empty">
                  {mentors.length === 0
                    ? "Пока нет опубликованных менторов"
                    : "Ничего не найдено"}
                </DescriptionElem>
              </div>
            )}
          </div>
        </div>
      </div>

      <FiltersModal
        isOpen={isFiltersOpen}
        onClose={handleCloseFilters}
        title="Все фильтры"
      >
        {isFiltersOpen && renderFiltersContent(modalFilterGroups)}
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
