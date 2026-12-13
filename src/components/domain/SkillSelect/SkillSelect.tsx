import { RiCloseLine } from "react-icons/ri";

import type { SkillSelectProps } from "./types";
import { Autocomplete } from "../../ui/Autocomplete/Autocomplete";
import "./SkillSelect.scss";

export const SkillSelect = ({
  id,
  query,
  options,
  selected,
  addedSkills,
  onQueryChange,
  onSelectedChange,
  placeholder = "Введите название навыка...",
  ariaLabel = "Навыки",
}: SkillSelectProps) => {
  const handleSelect = (skill: string) => {
    const normalizedSkill = skill.trim();
    const availableSkill = options.find(
      (item) => item.toLowerCase() === normalizedSkill.toLowerCase(),
    );

    if (!availableSkill) return;

    if (
      selected.some(
        (item) => item.toLowerCase() === availableSkill.toLowerCase(),
      )
    ) {
      onQueryChange("");
      return;
    }

    onSelectedChange([...selected, availableSkill]);
    onQueryChange("");
  };

  const handleRemove = (skill: string) => {
    onSelectedChange(selected.filter((item) => item !== skill));
  };

  return (
    <>
      <Autocomplete
        id={id}
        value={query}
        options={options.filter((option) => !selected.includes(option))}
        placeholder={placeholder}
        ariaLabel={ariaLabel}
        onChange={onQueryChange}
        onSelect={handleSelect}
      />

      {selected.length > 0 && (
        <div className="skill-select__chips">
          {selected.map((skill) => (
            <span
              className={`skill-select__chip${
                addedSkills?.has(skill) ? " skill-select__chip--added" : ""
              }`}
              key={skill}
            >
              {skill}
              <button
                type="button"
                className="skill-select__chip-remove"
                onClick={() => handleRemove(skill)}
                aria-label={`Удалить навык ${skill}`}
              >
                <RiCloseLine size={14} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </>
  );
};
