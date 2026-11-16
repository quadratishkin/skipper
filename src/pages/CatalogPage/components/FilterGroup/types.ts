type FilterOption = {
  value: string; // id для бэка, например "react"
  label: string; // отображаемое имя, например "React"
};

export type FilterGroupProps = {
  title: string; // "WEB-РАЗРАБОТКА"
  options: FilterOption[]; // ["React", "TypeScript", ...]
  selected: string[]; // выбранные value
  onChange: (selected: string[]) => void;
  isOpen: boolean;
  onToggle: () => void;
  isLast?: boolean;
};
