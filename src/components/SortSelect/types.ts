export type SortOption = "works" | "rating";

export interface SortSelectProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
  isCompact?: boolean;
}
