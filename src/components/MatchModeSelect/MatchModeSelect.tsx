import { useEffect, useRef, useState } from "react";
import { RiArrowDownSLine, RiCheckLine } from "react-icons/ri";

import "./MatchModeSelect.scss";
import type { IMatchModeSelect, MatchMode } from "./types";

const MATCH_MODE_OPTIONS: { value: MatchMode; label: string }[] = [
  { value: "any", label: "Любой из выбранных" },
  { value: "all", label: "Все выбранные" },
];

export const MatchModeSelect = ({ value, onChange }: IMatchModeSelect) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedLabel = MATCH_MODE_OPTIONS.find(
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

  const handleSelect = (mode: MatchMode) => {
    onChange(mode);
    setIsOpen(false);
  };

  return (
    <div className="match-mode-select" ref={rootRef}>
      <span className="match-mode-select__label">Тип фильтрации</span>

      <button
        type="button"
        className="match-mode-select__toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Тип фильтрации: ${selectedLabel}`}
      >
        <span className="match-mode-select__value">{selectedLabel}</span>
        <RiArrowDownSLine
          className={`match-mode-select__chevron${
            isOpen ? " match-mode-select__chevron--open" : ""
          }`}
          size={20}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          className="match-mode-select__menu"
          role="menu"
          aria-label="Условие выбора навыков"
        >
          {MATCH_MODE_OPTIONS.map((option) => {
            const isActive = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                className={`match-mode-select__option${
                  isActive ? " match-mode-select__option--active" : ""
                }`}
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
                {isActive && (
                  <RiCheckLine
                    className="match-mode-select__check"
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
