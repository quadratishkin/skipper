export type CalendarInputProps = {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  mode?: "date" | "month";
  min?: string;
  max?: string;
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  showDropdowns?: boolean;
  className?: string;
};
