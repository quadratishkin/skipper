import { useEffect, useMemo, useRef, useState } from "react";
import { RiArrowUpLine, RiFilterLine } from "react-icons/ri";
import { useSearchParams } from "react-router";

import "./CatalogPage.scss";
import { CatalogFilters } from "./CatalogFilters";
import {
  createGroupOpenState,
  filterMentors,
  getSelectedSkillLabels,
  sortMentors,
  toggleGroupOpenState,
} from "./catalogFiltersUtils";
import {
  getMentors,
  getMentorsErrorMessage,
  mapMentorListItem,
} from "../../api/mentors";
import { FiltersModal } from "./components/FiltersModal/FiltersModal";
import type { MatchMode } from "./components/MatchModeSelect/types";
import { MentorCard } from "./components/MentorCard/MentorCard";
import type { CatalogSortOption } from "./types";
import { SearchInput } from "../../components/ui/SearchInput/SearchInput";
import { SortSelect } from "../../components/ui/SortSelect/SortSelect";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { FILTER_GROUPS, TOP_FILTER_GROUPS } from "../../data/FilterGroupsData";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import type { Mentor } from "../../types/mentor";

const MENTORS_PAGE_SIZE = 30;
const LOAD_MORE_DELAY = 500;
const SCROLL_TOP_THRESHOLD = 400;

const SORT_OPTIONS = [
  { value: "works", label: "По количеству работ" },
  { value: "rating", label: "По оценке" },
] as const;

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

  const [openSidebarFilterGroups, setOpenSidebarFilterGroups] = useState<
    Record<string, boolean>
  >(() => createGroupOpenState(FILTER_GROUPS, false));

  const [openModalFilterGroups, setOpenModalFilterGroups] = useState<
    Record<string, boolean>
  >(() => createGroupOpenState(FILTER_GROUPS, false));

  // Поиск по имени и фамилии
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // Поиск конкретного навыка внутри фильтров
  const [filterSearch, setFilterSearch] = useState("");

  // Условие совпадения навыков: любой из выбранных или все сразу
  const [matchMode, setMatchMode] = useState<MatchMode>(() =>
    searchParams.get("match") === "all" ? "all" : "any",
  );

  // Сортировка: по умолчанию по количеству выполненных работ
  const [sortBy, setSortBy] = useState<CatalogSortOption>(() =>
    searchParams.get("sort") === "rating" ? "rating" : "works",
  );

  // Сколько карточек показано; следующие порции подгружаются при скролле
  const [visibleMentorsCount, setVisibleMentorsCount] =
    useState(MENTORS_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isMentorsLoading, setIsMentorsLoading] = useState(true);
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
  const handleToggleSidebarFilterGroup = (title: string) => {
    setOpenSidebarFilterGroups((prev) => toggleGroupOpenState(prev, title));
  };

  const handleToggleModalFilterGroup = (title: string) => {
    setOpenModalFilterGroups((prev) => toggleGroupOpenState(prev, title));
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

  const handleSortChange = (option: CatalogSortOption) => {
    if (option === sortBy) return;

    setSortBy(option);
    resetPagination();
  };

  const selectedSkillLabels = useMemo(
    () => getSelectedSkillLabels(FILTER_GROUPS, selectedFilters),
    [selectedFilters],
  );

  const filteredMentors = useMemo(
    () =>
      filterMentors(mentors, {
        query: searchQuery,
        skillLabels: selectedSkillLabels,
        matchMode,
      }),
    [mentors, searchQuery, selectedSkillLabels, matchMode],
  );

  const sortedMentors = useMemo(
    () => sortMentors(filteredMentors, sortBy),
    [filteredMentors, sortBy],
  );

  const visibleMentors = useMemo(
    () => sortedMentors.slice(0, visibleMentorsCount),
    [sortedMentors, visibleMentorsCount],
  );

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

  const isSearchingFilters = filterSearch.trim().length > 0;
  const sidebarFilterGroups = isSearchingFilters
    ? FILTER_GROUPS
    : TOP_FILTER_GROUPS;

  return (
    <section className="catalog">
      <div className="container">
        <div className="catalog__wrapper">
          {!isMobileFilters && (
            <aside className="catalog__filters">
              <div className="catalog__filters-head">
                <TitleElem level={2} className="catalog__filters-title">
                  Фильтры
                </TitleElem>

                <button
                  type="button"
                  className="catalog__filters-clear"
                  onClick={handleResetFilters}
                >
                  Очистить
                </button>
              </div>

              <CatalogFilters
                groups={sidebarFilterGroups}
                searchValue={filterSearch}
                onSearchChange={setFilterSearch}
                matchMode={matchMode}
                onMatchModeChange={handleMatchModeChange}
                selectedFilters={selectedFilters}
                onFiltersChange={handleFiltersChange}
                openGroups={openSidebarFilterGroups}
                onToggleGroup={handleToggleSidebarFilterGroup}
                onShowAll={() => setIsFiltersOpen(true)}
              />
            </aside>
          )}

          <div className="catalog__content">
            <div className="catalog__content-header">
              <TitleElem level={1} className="catalog__content-title">
                Каталог менторов
              </TitleElem>
            </div>

            <div className="catalog__search-row">
              <SearchInput
                className="catalog__search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Поиск по имени или фамилии"
                ariaLabel="Поиск по имени или фамилии"
              />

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
                <SortSelect
                  value={sortBy}
                  options={SORT_OPTIONS}
                  onChange={handleSortChange}
                />
              </div>

              <div className="catalog__sort catalog__sort--mobile">
                <SortSelect
                  value={sortBy}
                  options={SORT_OPTIONS}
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
        onReset={handleResetFilters}
        onApply={handleCloseFilters}
      >
        {isFiltersOpen && (
          <CatalogFilters
            groups={FILTER_GROUPS}
            searchValue={filterSearch}
            onSearchChange={setFilterSearch}
            matchMode={matchMode}
            onMatchModeChange={handleMatchModeChange}
            selectedFilters={selectedFilters}
            onFiltersChange={handleFiltersChange}
            openGroups={openModalFilterGroups}
            onToggleGroup={handleToggleModalFilterGroup}
          />
        )}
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
