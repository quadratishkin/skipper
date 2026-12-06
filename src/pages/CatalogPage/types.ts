import type { MatchMode } from "./components/MatchModeSelect/types";
import type { FilterGroupData } from "../../data/FilterGroupsData";

export type CatalogSortOption = "works" | "rating";

export type MentorFilterOptions = {
  query: string;
  skillLabels: string[];
  matchMode: MatchMode;
};

export type CatalogFiltersProps = {
  groups: FilterGroupData[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  matchMode: MatchMode;
  onMatchModeChange: (mode: MatchMode) => void;
  selectedFilters: string[];
  onFiltersChange: (filters: string[]) => void;
  openGroups: Record<string, boolean>;
  onToggleGroup: (title: string) => void;
  onShowAll?: () => void;
};
