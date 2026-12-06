import { useMemo } from "react";

import { filterGroupsByQuery } from "./catalogFiltersUtils";
import { FilterGroup } from "./components/FilterGroup/FilterGroup";
import { MatchModeSelect } from "./components/MatchModeSelect/MatchModeSelect";
import type { CatalogFiltersProps } from "./types";
import { SearchInput } from "../../components/ui/SearchInput/SearchInput";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";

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
      <SearchInput
        className="catalog__filter-search"
        size="sm"
        value={searchValue}
        onChange={onSearchChange}
        placeholder="Найти навык"
        ariaLabel="Найти навык"
      />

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
