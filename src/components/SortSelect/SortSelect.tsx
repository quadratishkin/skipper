import { useEffect, useRef, useState } from "react";
import { RiArrowUpDownLine, RiCheckLine } from "react-icons/ri";

import "./SortSelect.scss";
import type { ISortSelect, SortOption } from "./types";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "works", label: "По количеству работ" },
  { value: "rating", label: "По оценке" },
];

export const SortSelect = ({
  value,
  onChange,
  isCompact = false,
}: ISortSelect) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedLabel = SORT_OPTIONS.find(
    (option) => option.value === value,
  )?.label;

  useEffect(() => {
    if (!isOpen) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (option: SortOption) => {
    onChange(option);
    setIsOpen(false);
  };

  return (
    <div
      className={`sort-select${isCompact ? " sort-select--compact" : ""}`}
      ref={rootRef}
    >
      <button
        type="button"
        className="sort-select__toggle"
        onClick={() => setIsOpen((prev) => !prev)}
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
        <div
          className="sort-select__menu"
          role="menu"
          aria-label="Сортировка"
        >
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
