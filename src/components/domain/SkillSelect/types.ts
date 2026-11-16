export type SkillSelectProps = {
  id: string;
  query: string;
  options: string[];
  selected: string[];
  onQueryChange: (value: string) => void;
  onSelectedChange: (skills: string[]) => void;
  placeholder?: string;
  ariaLabel?: string;
};
