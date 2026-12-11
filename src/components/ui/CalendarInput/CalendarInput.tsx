import { format, isValid, parse } from "date-fns";
import { ru } from "date-fns/locale";
import { useEffect, useRef, useState } from "react";
import DatePicker, {
  registerLocale,
  type ReactDatePickerCustomHeaderProps,
} from "react-datepicker";

import type { CalendarInputProps } from "./types";
import "react-datepicker/dist/react-datepicker.css";
import "./CalendarInput.scss";

registerLocale("ru", ru);

const DATE_VALUE_FORMAT = "yyyy-MM-dd";
const MONTH_VALUE_FORMAT = "yyyy-MM";
const DATE_DISPLAY_FORMAT = "dd.MM.yyyy";
const MONTH_DISPLAY_FORMAT = "MM.yyyy";
const MIN_YEAR = 1900;
const MOBILE_QUERY = "(max-width: 768px)";

const MONTH_NAMES = Array.from({ length: 12 }, (_, index) => {
  const label = format(new Date(2020, index, 1), "LLLL", { locale: ru });

  return label.charAt(0).toUpperCase() + label.slice(1);
});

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

const getDaysInMonth = (month: number | null, year?: number): number => {
  if (month === null) return 31;
  if (month === 2) {
    if (year === undefined) return 29;

    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

    return isLeapYear ? 29 : 28;
  }

  return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 31;
};

const getYearBound = (value?: string): number | undefined => {
  if (!value) return undefined;

  const year = Number.parseInt(value.slice(0, 4), 10);

  return Number.isFinite(year) ? year : undefined;
};

const formatDateInputMask = (
  value: string,
  minYear?: number,
  maxYear?: number,
): string => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  let dayDigits = digits.slice(0, 2);
  let monthDigits = digits.slice(2, 4);
  let yearDigits = digits.slice(4, 8);
  const year =
    yearDigits.length === 4 ? Number.parseInt(yearDigits, 10) : undefined;
  const month =
    monthDigits.length === 2
      ? Math.min(Math.max(Number.parseInt(monthDigits, 10), 1), 12)
      : null;

  if (month !== null) {
    monthDigits = String(month).padStart(2, "0");
  }

  if (dayDigits.length === 2) {
    const maxDay = getDaysInMonth(month, year);
    const day = Math.min(Math.max(Number.parseInt(dayDigits, 10), 1), maxDay);

    dayDigits = String(day).padStart(2, "0");
  }

  if (yearDigits.length === 4) {
    let normalizedYear = Number.parseInt(yearDigits, 10);

    if (minYear !== undefined) {
      normalizedYear = Math.max(normalizedYear, minYear);
    }

    if (maxYear !== undefined) {
      normalizedYear = Math.min(normalizedYear, maxYear);
    }

    yearDigits = String(normalizedYear).padStart(4, "0");
  }

  const normalized = `${dayDigits}${monthDigits}${yearDigits}`;

  if (normalized.length <= 2) return normalized;
  if (normalized.length <= 4) {
    return `${normalized.slice(0, 2)}.${normalized.slice(2)}`;
  }

  return `${normalized.slice(0, 2)}.${normalized.slice(2, 4)}.${normalized.slice(4)}`;
};

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const handleChange = () => setIsMobile(mediaQuery.matches);

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return isMobile;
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
  placeholder,
  ariaLabel,
  showDropdowns = false,
  className,
}: CalendarInputProps) => {
  const selected = parseValue(value, mode);
  const minDate = parseValue(min ?? "", mode) ?? undefined;
  const maxDate = parseValue(max ?? "", mode) ?? undefined;
  const minYear = getYearBound(min);
  const maxYear = getYearBound(max);
  const displayFormat =
    mode === "month" ? MONTH_DISPLAY_FORMAT : DATE_DISPLAY_FORMAT;
  const [isMonthOpen, setIsMonthOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const hasCustomDateHeader = showDropdowns && mode === "date";
  const useSidePlacement = !isMobile && hasCustomDateHeader;
  const controlClassName = `calendar-input__control${
    mode === "month" ? " calendar-input__control--month" : ""
  }${className ? ` ${className}` : ""}`;

  useEffect(() => {
    if (!isMonthOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setIsMonthOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMonthOpen]);

  const renderCustomHeader = ({
    date,
    changeMonth,
    changeYear,
    decreaseMonth,
    increaseMonth,
    prevMonthButtonDisabled,
    nextMonthButtonDisabled,
  }: ReactDatePickerCustomHeaderProps) => {
    const year = date.getFullYear();
    const years = Array.from(
      { length: Math.max(1, new Date().getFullYear() - MIN_YEAR + 1) },
      (_, index) => new Date().getFullYear() - index,
    );

    if (!years.includes(year)) {
      years.unshift(year);
    }

    return (
      <div className="calendar-input__header" ref={headerRef}>
        <button
          type="button"
          className="calendar-input__nav"
          onClick={decreaseMonth}
          disabled={prevMonthButtonDisabled}
          aria-label="Предыдущий месяц"
        >
          ‹
        </button>

        <div className="calendar-input__header-controls">
          <button
            type="button"
            className="calendar-input__header-button"
            onClick={() => setIsMonthOpen((prev) => !prev)}
            aria-expanded={isMonthOpen}
          >
            {MONTH_NAMES[date.getMonth()]}
          </button>

          <select
            className="calendar-input__year-select"
            value={year}
            onChange={(event) => {
              changeYear(Number(event.target.value));
              setIsMonthOpen(false);
            }}
            aria-label="Год"
          >
            {years.map((optionYear) => (
              <option key={optionYear} value={optionYear}>
                {optionYear}
              </option>
            ))}
          </select>

          {isMonthOpen && (
            <div className="calendar-input__month-grid">
              {MONTH_NAMES.map((monthName, index) => (
                <button
                  key={monthName}
                  type="button"
                  className={`calendar-input__month-option${
                    index === date.getMonth()
                      ? " calendar-input__month-option--selected"
                      : ""
                  }`}
                  onClick={() => {
                    changeMonth(index);
                    setIsMonthOpen(false);
                  }}
                >
                  {monthName}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="calendar-input__nav"
          onClick={increaseMonth}
          disabled={nextMonthButtonDisabled}
          aria-label="Следующий месяц"
        >
          ›
        </button>
      </div>
    );
  };

  return (
    <DatePicker
      id={id}
      name={name}
      selected={selected}
      onChange={(date: Date | null) => onChange(formatValue(date, mode))}
      onChangeRaw={(event) => {
        if (mode !== "date") return;

        const target = event.target as HTMLInputElement;

        target.value = formatDateInputMask(target.value, minYear, maxYear);
      }}
      dateFormat={displayFormat}
      locale="ru"
      minDate={minDate}
      maxDate={maxDate}
      disabled={disabled}
      placeholderText={placeholder}
      ariaLabel={ariaLabel}
      className={controlClassName}
      wrapperClassName={`calendar-input${
        mode === "month" ? " calendar-input--month" : ""
      }`}
      calendarClassName={`calendar-input__popup${
        useSidePlacement ? " calendar-input__popup--side" : ""
      }`}
      renderCustomHeader={hasCustomDateHeader ? renderCustomHeader : undefined}
      showMonthYearPicker={mode === "month"}
      showPopperArrow={false}
      withPortal={isMobile}
      popperPlacement={useSidePlacement ? "right-start" : "bottom-start"}
      popperProps={{ middleware: [] } as never}
      autoComplete="off"
    />
  );
};
