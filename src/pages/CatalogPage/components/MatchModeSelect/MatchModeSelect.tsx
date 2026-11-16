import { RiArrowDownSLine, RiCheckLine } from "react-icons/ri";

import "./MatchModeSelect.scss";
import type { MatchModeSelectProps, MatchMode } from "./types";
import { useDropdown } from "../../../../hooks/useDropdown";

const MATCH_MODE_OPTIONS: { value: MatchMode; label: string }[] = [
  { value: "any", label: "Любой из выбранных" },
  { value: "all", label: "Все выбранные" },
];

export const MatchModeSelect = ({ value, onChange }: MatchModeSelectProps) => {
  const { isOpen, toggle, close, rootRef } = useDropdown();

  const selectedLabel = MATCH_MODE_OPTIONS.find(
    (option) => option.value === value,
  )?.label;

  const handleSelect = (mode: MatchMode) => {
    onChange(mode);
    close();
  };

  return (
    <div className="match-mode-select" ref={rootRef}>
      <span className="match-mode-select__label">Тип фильтрации</span>

      <button
        type="button"
        className="match-mode-select__toggle"
        onClick={toggle}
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
