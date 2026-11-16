export type TextAreaProps = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  ariaLabel?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  maxLength?: number;
  placeholder?: string;
  className?: string;
  onChange?: (value: string) => void;
};
