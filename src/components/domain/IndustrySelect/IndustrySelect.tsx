import type { IndustrySelectProps } from "./types";
import { INDUSTRIES } from "../../../data/industries";
import { Autocomplete } from "../../ui/Autocomplete/Autocomplete";

const INDUSTRY_OPTIONS = INDUSTRIES.map(({ name }) => name);

export const IndustrySelect = ({
  id,
  value,
  onChange,
  onSelect,
  placeholder = "Введите название отрасли...",
  ariaLabel = "Отрасль или направление",
}: IndustrySelectProps) => (
  <Autocomplete
    id={id}
    value={value}
    options={INDUSTRY_OPTIONS}
    placeholder={placeholder}
    ariaLabel={ariaLabel}
    onChange={onChange}
    onSelect={onSelect ?? onChange}
  />
);
