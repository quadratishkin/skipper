import { RiArrowUpDownLine, RiCheckLine } from "react-icons/ri";

import type { SortSelectProps } from "./types";
import { useDropdown } from "../../../hooks/useDropdown";
import "./SortSelect.scss";

export function SortSelect<T extends string>({
  value,
  options,
  onChange,
  isCompact = false,
  className,
  ariaLabel = "Сортировка",
}: SortSelectProps<T>) {
  const { isOpen, toggle, close, rootRef } = useDropdown();

  const selectedLabel = options.find((option) => option.value === value)?.label;
  const classNames = [
    "sort-select",
    isCompact && "sort-select--compact",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleSelect = (option: T) => {
    onChange(option);
    close();
  };

  return (
    <div className={classNames} ref={rootRef}>
      <button
        type="button"
        className="sort-select__toggle"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${ariaLabel}: ${selectedLabel ?? ""}`}
      >
        <RiArrowUpDownLine
          className="sort-select__icon"
          size={isCompact ? 24 : 20}
          aria-hidden="true"
        />

        {!isCompact && (
          <span className="sort-select__value">{selectedLabel}</span>
        )}
      </button>

      {isOpen && (
        <div className="sort-select__menu" role="menu" aria-label={ariaLabel}>
          {options.map((option) => {
            const isActive = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                className={`sort-select__option${
                  isActive ? " sort-select__option--active" : ""
                }`}
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
                {isActive && (
                  <RiCheckLine
                    className="sort-select__check"
                    size={18}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
