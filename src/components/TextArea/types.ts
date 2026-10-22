export interface TextAreaProps {
  id?: string;
  name?: string;
  defaultValue?: string;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  onChange?: (value: string) => void;
}
