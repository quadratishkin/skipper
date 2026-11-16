export type SortOption = "works" | "rating";

export type SortSelectProps = {
  value: SortOption;
  onChange: (value: SortOption) => void;
  isCompact?: boolean;
};
