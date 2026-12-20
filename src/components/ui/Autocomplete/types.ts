export type AutocompleteProps = {
  id: string;
  value: string;
  options: string[];
  placeholder: string;
  ariaLabel?: string;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
};
