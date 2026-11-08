import type { IndustrySelectProps } from "./types";
import { INDUSTRIES_WITH_SKILLS } from "../../data/industriesWithSkills";
import { Autocomplete } from "../Autocomplete/Autocomplete";

const INDUSTRY_OPTIONS = INDUSTRIES_WITH_SKILLS.map(({ industry }) => industry);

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
