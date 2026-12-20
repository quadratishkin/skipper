export type IndustrySelectProps = {
  id: string;
  value: string;
  options?: string[];
  onChange: (value: string) => void;
  onSelect?: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
};
