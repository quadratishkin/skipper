import { format, isValid, parse } from "date-fns";
import { ru } from "date-fns/locale";
import DatePicker, { registerLocale } from "react-datepicker";

import type { CalendarInputProps } from "./types";
import "react-datepicker/dist/react-datepicker.css";
import "./CalendarInput.scss";

registerLocale("ru", ru);

const DATE_VALUE_FORMAT = "yyyy-MM-dd";
const MONTH_VALUE_FORMAT = "yyyy-MM";
const DATE_DISPLAY_FORMAT = "dd.MM.yyyy";
const MONTH_DISPLAY_FORMAT = "MM.yyyy";

const parseValue = (
  value: string,
  mode: CalendarInputProps["mode"],
): Date | null => {
  if (!value) return null;

  const parsed = parse(
    value,
    mode === "month" ? MONTH_VALUE_FORMAT : DATE_VALUE_FORMAT,
    new Date(),
  );

  return isValid(parsed) ? parsed : null;
};

const formatValue = (date: Date | null, mode: CalendarInputProps["mode"]) => {
  if (!date) return "";

  return format(
    date,
    mode === "month" ? MONTH_VALUE_FORMAT : DATE_VALUE_FORMAT,
  );
};

export const CalendarInput = ({
  id,
  name,
  value,
  onChange,
  mode = "date",
  min,
  max,
  disabled,
  readOnly,
  placeholder,
  ariaLabel,
  ariaDescribedBy,
  ariaInvalid,
  className,
}: CalendarInputProps) => {
  const selected = parseValue(value, mode);
  const minDate = parseValue(min ?? "", mode) ?? undefined;
  const maxDate = parseValue(max ?? "", mode) ?? undefined;
  const displayFormat =
    mode === "month" ? MONTH_DISPLAY_FORMAT : DATE_DISPLAY_FORMAT;

  if (readOnly) {
    return (
      <input
        id={id}
        name={name}
        type="text"
        className={className}
        value={selected ? format(selected, displayFormat) : ""}
        readOnly
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
      />
    );
  }

  return (
    <DatePicker
      id={id}
      name={name}
      selected={selected}
      onChange={(date: Date | null) => onChange(formatValue(date, mode))}
      dateFormat={displayFormat}
      locale="ru"
      minDate={minDate}
      maxDate={maxDate}
      disabled={disabled}
      placeholderText={placeholder}
      ariaLabel={ariaLabel}
      ariaDescribedBy={ariaDescribedBy}
      ariaInvalid={ariaInvalid ? "true" : undefined}
      className={className}
      wrapperClassName="calendar-input"
      calendarClassName="calendar-input__popup"
      showMonthYearPicker={mode === "month"}
      showPopperArrow={false}
      autoComplete="off"
    />
  );
};
