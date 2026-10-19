export type SortOption = "works" | "rating";

export interface ISortSelect {
  value: SortOption;
  onChange: (value: SortOption) => void;
  isCompact?: boolean;
}
