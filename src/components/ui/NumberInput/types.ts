export type NumberInputProps = {
  id?: string;
  name?: string;
  value: string;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  required?: boolean;
  disabled?: boolean;
  inputMode?: "numeric" | "decimal";
  onChange: (value: string) => void;
};
