export type AutocompleteProps = {
  id: string;
  value: string;
  options: string[];
  placeholder: string;
  ariaLabel?: string;
  maxSuggestions?: number;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
};
