import { useEffect, useRef } from "react";
import { RiArrowDownSLine, RiArrowUpSLine } from "react-icons/ri";

import "./FilterGroup.scss";
import type { FilterGroupProps } from "./types";

export const FilterGroup = ({
  title,
  options,
  selected,
  onChange,
  isOpen,
  onToggle,
  isLast = false,
}: FilterGroupProps) => {
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const selectedCount = options.filter((option) =>
    selected.includes(option.value),
  ).length;
  const allSelected = selectedCount === options.length;
  const someSelected = selectedCount > 0;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = someSelected && !allSelected;
    }
  }, [someSelected, allSelected]);

  // Клик по чекбоксу у заголовка — выбрать/снять все
  const handleToggleAll = () => {
    if (allSelected) {
      onChange(
        selected.filter(
          (value) => !options.some((option) => option.value === value),
        ),
      );
      return;
    }

    const newSelected = new Set(selected);
    options.forEach((option) => newSelected.add(option.value));
    onChange(Array.from(newSelected));
  };

  const handleToggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div className={`filter-group${isLast ? " filter-group--last" : ""}`}>
      <div className="filter-group__header">
        <input
          ref={headerCheckboxRef}
          type="checkbox"
          checked={allSelected}
          onChange={handleToggleAll}
          className="filter-group__checkbox"
          aria-label={
            allSelected
              ? `Снять все навыки: ${title}`
              : `Выбрать все навыки: ${title}`
          }
        />

        <button
          type="button"
          className="filter-group__toggle"
          onClick={onToggle}
          aria-label={
            isOpen ? `Свернуть раздел ${title}` : `Развернуть раздел ${title}`
          }
          aria-expanded={isOpen}
        >
          <span className="filter-group__title">{title}</span>

          {isOpen ? (
            <RiArrowUpSLine size={20} />
          ) : (
            <RiArrowDownSLine size={20} />
          )}
        </button>
      </div>

      {isOpen && (
        <ul className="filter-group__list">
          {options.map((option) => {
            const isChecked = selected.includes(option.value);
            return (
              <li key={option.value} className="filter-group__item">
                <label className="filter-group__option">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleToggleOption(option.value)}
                    className="filter-group__checkbox"
                  />
                  <span className="filter-group__label">{option.label}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
