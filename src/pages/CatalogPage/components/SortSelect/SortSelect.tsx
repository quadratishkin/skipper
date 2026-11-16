import { RiArrowUpDownLine, RiCheckLine } from "react-icons/ri";

import "./SortSelect.scss";
import type { SortSelectProps, SortOption } from "./types";
import { useDropdown } from "../../../../hooks/useDropdown";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "works", label: "По количеству работ" },
  { value: "rating", label: "По оценке" },
];

export const SortSelect = ({
  value,
  onChange,
  isCompact = false,
}: SortSelectProps) => {
  const { isOpen, toggle, close, rootRef } = useDropdown();

  const selectedLabel = SORT_OPTIONS.find(
    (option) => option.value === value,
  )?.label;

  const handleSelect = (option: SortOption) => {
    onChange(option);
    close();
  };

  return (
    <div
      className={`sort-select${isCompact ? " sort-select--compact" : ""}`}
      ref={rootRef}
    >
      <button
        type="button"
        className="sort-select__toggle"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Сортировка: ${selectedLabel}`}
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
        <div className="sort-select__menu" role="menu" aria-label="Сортировка">
          {SORT_OPTIONS.map((option) => {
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
};
