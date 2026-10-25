export interface TextAreaProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  onChange?: (value: string) => void;
}
