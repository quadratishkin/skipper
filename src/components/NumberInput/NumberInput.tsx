import "./NumberInput.scss";
import type { NumberInputProps } from "./types";

export const NumberInput = ({
  id,
  name,
  value,
  min,
  max,
  step,
  placeholder,
  className,
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  required,
  disabled,
  inputMode,
  onChange,
}: NumberInputProps) => (
  <input
    id={id}
    name={name}
    type="number"
    className={["number-input", className].filter(Boolean).join(" ")}
    value={value}
    min={min}
    max={max}
    step={step}
    placeholder={placeholder}
    aria-label={ariaLabel}
    aria-invalid={ariaInvalid}
    aria-describedby={ariaDescribedBy}
    required={required}
    disabled={disabled}
    inputMode={inputMode}
    onChange={(event) => onChange(event.target.value)}
    onWheel={(event) => event.currentTarget.blur()}
  />
);
