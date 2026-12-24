import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import {
  buildFilterGroups,
  buildTopFilterGroups,
} from "../../../data/FilterGroupsData";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../../../data/industriesWithSkills";
import { useIndustriesWithSkills } from "../../../hooks/useIndustriesWithSkills";
import {
  getSelectedSkillLabels,
  toggleGroupOpenState,
} from "../catalogFiltersUtils";
import type { MatchMode } from "../components/MatchModeSelect/types";
import type { CatalogSortOption } from "../types";

export const useCatalogFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("query") ?? "";
  const { data: industriesWithSkills } = useIndustriesWithSkills();

  const filterGroups = useMemo(
    () =>
      buildFilterGroups(industriesWithSkills ?? INDUSTRIES_WITH_SKILLS_DATA),
    [industriesWithSkills],
  );
  const topFilterGroups = useMemo(
    () => buildTopFilterGroups(filterGroups),
    [filterGroups],
  );

  // Выбранные фильтры восстанавливаются из URL при возврате на страницу
  const [selectedFilters, setSelectedFilters] = useState<string[]>(() => {
    const skills = searchParams.get("skills");

    return skills ? skills.split(",").filter(Boolean) : [];
  });

  // Видимость фильтров на мобильных (на десктопе панель всегда видна)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const [openSidebarFilterGroups, setOpenSidebarFilterGroups] = useState<
    Record<string, boolean>
  >({});

  const [openModalFilterGroups, setOpenModalFilterGroups] = useState<
    Record<string, boolean>
  >({});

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

  const selectedSkillLabels = useMemo(
    () => getSelectedSkillLabels(filterGroups, selectedFilters),
    [filterGroups, selectedFilters],
  );

  const toggleSidebarFilterGroup = (title: string) => {
    setOpenSidebarFilterGroups((prev) => toggleGroupOpenState(prev, title));
  };

  const toggleModalFilterGroup = (title: string) => {
    setOpenModalFilterGroups((prev) => toggleGroupOpenState(prev, title));
  };

  const resetFilters = () => {
    setSelectedFilters([]);
    setFilterSearch("");
    setMatchMode("any");
  };

  return {
    filterGroups,
    topFilterGroups,
    selectedFilters,
    setSelectedFilters,
    isFiltersOpen,
    setIsFiltersOpen,
    openSidebarFilterGroups,
    openModalFilterGroups,
    searchQuery,
    setSearchQuery,
    filterSearch,
    setFilterSearch,
    matchMode,
    setMatchMode,
    sortBy,
    setSortBy,
    selectedSkillLabels,
    toggleSidebarFilterGroup,
    toggleModalFilterGroup,
    resetFilters,
  };
};
