import { RiCloseLine, RiSearchLine } from "react-icons/ri";

import "./SearchInput.scss";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel?: string;
  className?: string;
  size?: "md" | "sm";
};

export const SearchInput = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
  size = "md",
}: SearchInputProps) => {
  const classNames = [
    "search-input",
    size === "sm" && "search-input--sm",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={classNames}>
      <RiSearchLine
        className="search-input__icon"
        size={size === "sm" ? 18 : 20}
        aria-hidden="true"
      />
      <input
        type="search"
        className="search-input__field"
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />

      {value.length > 0 && (
        <button
          type="button"
          className="search-input__clear"
          onClick={() => onChange("")}
          aria-label="Очистить поиск"
        >
          <RiCloseLine size={18} aria-hidden="true" />
        </button>
      )}
    </label>
  );
};
