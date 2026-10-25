import type { KeyboardEvent } from "react";

import "./Autocomplete.scss";
import { useDropdown } from "../../hooks/useDropdown";

export interface AutocompleteProps {
  id: string;
  value: string;
  options: string[];
  placeholder: string;
  ariaLabel?: string;
  maxSuggestions?: number;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
}

export const Autocomplete = ({
  id,
  value,
  options,
  placeholder,
  ariaLabel,
  maxSuggestions = 8,
  onChange,
  onSelect,
}: AutocompleteProps) => {
  const { isOpen, open, close, rootRef } = useDropdown();

  const normalizedValue = value.trim().toLowerCase();
  const suggestions = options
    .filter((option) => option.toLowerCase().includes(normalizedValue))
    .slice(0, maxSuggestions);

  const listboxId = `${id}-listbox`;
  const isExpanded = isOpen && suggestions.length > 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      close();
      return;
    }

    if (event.key === "Enter" && suggestions[0]) {
      event.preventDefault();
      onSelect(suggestions[0]);
      close();
    }
  };

  return (
    <div className="autocomplete" ref={rootRef}>
      <input
        id={id}
        type="text"
        className="autocomplete__input"
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        aria-autocomplete="list"
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? listboxId : undefined}
        role="combobox"
        value={value}
        autoComplete="off"
        onFocus={open}
        onChange={(event) => {
          onChange(event.target.value);
          open();
        }}
        onKeyDown={handleKeyDown}
      />

      {isExpanded && (
        <div className="autocomplete__list" id={listboxId} role="listbox">
          {suggestions.map((option) => (
            <button
              key={option}
              type="button"
              className="autocomplete__option"
              role="option"
              aria-selected={false}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onSelect(option);
                close();
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
