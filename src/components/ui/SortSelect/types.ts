export type SortSelectOption<T extends string> = {
  value: T;
  label: string;
};

export type SortSelectProps<T extends string> = {
  value: T;
  options: readonly SortSelectOption<T>[];
  onChange: (value: T) => void;
  isCompact?: boolean;
  className?: string;
  ariaLabel?: string;
};
