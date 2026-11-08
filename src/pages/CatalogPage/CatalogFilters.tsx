import { useMemo } from "react";
import { RiSearchLine } from "react-icons/ri";

import { filterGroupsByQuery } from "./catalogFiltersUtils";
import type { CatalogFiltersProps } from "./types";
import { FilterGroup } from "../../components/FilterGroup/FilterGroup";
import { MatchModeSelect } from "../../components/MatchModeSelect/MatchModeSelect";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";

export const CatalogFilters = ({
  groups,
  searchValue,
  onSearchChange,
  matchMode,
  onMatchModeChange,
  selectedFilters,
  onFiltersChange,
  openGroups,
  onToggleGroup,
  onShowAll,
}: CatalogFiltersProps) => {
  const isSearching = searchValue.trim().length > 0;
  const filteredGroups = useMemo(
    () => filterGroupsByQuery(groups, searchValue),
    [groups, searchValue],
  );

  return (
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
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <MatchModeSelect value={matchMode} onChange={onMatchModeChange} />

      {filteredGroups.length > 0 ? (
        filteredGroups.map((group, index) => (
          <FilterGroup
            key={group.title}
            title={group.title}
            options={group.options}
            selected={selectedFilters}
            onChange={onFiltersChange}
            isOpen={isSearching || (openGroups[group.title] ?? false)}
            onToggle={() => onToggleGroup(group.title)}
            isLast={index === filteredGroups.length - 1}
          />
        ))
      ) : (
        <DescriptionElem className="catalog__filters-empty">
          Ничего не найдено
        </DescriptionElem>
      )}

      {onShowAll && (
        <div className="catalog__filters-actions">
          <button
            type="button"
            className="catalog__filters-action catalog__filters-action--primary"
            onClick={onShowAll}
          >
            Показать все фильтры
          </button>
        </div>
      )}
    </>
  );
};
