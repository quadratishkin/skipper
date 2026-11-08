import { RiDeleteBinLine } from "react-icons/ri";

import type { WorkExperienceEditorProps } from "./types";
import type { PublicProfileWorkExperience } from "../../../api/profile";
import { DeleteButton, ExtraButton } from "../../../components/FormButtons";
import { FormField } from "../../../components/FormField/FormField";
import { TextArea } from "../../../components/TextArea/TextArea";
import "./WorkExperienceEditor.scss";

const createEmptyExperience = (): PublicProfileWorkExperience => ({
  company_name: "",
  position: "",
  start_date: "",
  end_date: null,
  description: "",
});

export const WorkExperienceEditor = ({
  items,
  onChange,
}: WorkExperienceEditorProps) => {
  const updateItem = (
    index: number,
    patch: Partial<PublicProfileWorkExperience>,
  ) => {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="work-experience-editor">
      {items.map((item, index) => (
        <div className="work-experience-editor__item" key={index}>
          <div className="work-experience-editor__head">
            <span className="work-experience-editor__item-title">
              Место работы {index + 1}
            </span>

            <DeleteButton
              className="work-experience-editor__remove"
              onClick={() => removeItem(index)}
              aria-label={`Удалить место работы ${index + 1}`}
              title="Удалить место работы"
            >
              <RiDeleteBinLine size={16} aria-hidden="true" />
            </DeleteButton>
          </div>

          <div className="work-experience-editor__grid">
            <FormField
              label="Компания"
              htmlFor={`work-company-${index}`}
              className="work-experience-editor__field"
              labelClassName="work-experience-editor__label"
            >
              <input
                id={`work-company-${index}`}
                type="text"
                className="work-experience-editor__input"
                value={item.company_name}
                onChange={(event) =>
                  updateItem(index, { company_name: event.target.value })
                }
                placeholder="Название компании"
              />
            </FormField>

            <FormField
              label="Должность"
              htmlFor={`work-position-${index}`}
              className="work-experience-editor__field"
              labelClassName="work-experience-editor__label"
            >
              <input
                id={`work-position-${index}`}
                type="text"
                className="work-experience-editor__input"
                value={item.position}
                onChange={(event) =>
                  updateItem(index, { position: event.target.value })
                }
                placeholder="Например: Backend-разработчик"
              />
            </FormField>

            <FormField
              label="Начало"
              htmlFor={`work-start-${index}`}
              className="work-experience-editor__field"
              labelClassName="work-experience-editor__label"
            >
              <input
                id={`work-start-${index}`}
                type="month"
                className="work-experience-editor__input"
                value={item.start_date}
                onChange={(event) =>
                  updateItem(index, { start_date: event.target.value })
                }
              />
            </FormField>

            <FormField
              label="Окончание"
              htmlFor={`work-end-${index}`}
              className="work-experience-editor__field"
              labelClassName="work-experience-editor__label"
            >
              <input
                id={`work-end-${index}`}
                type="month"
                className="work-experience-editor__input"
                value={item.end_date ?? ""}
                onChange={(event) =>
                  updateItem(index, { end_date: event.target.value || null })
                }
              />
            </FormField>
          </div>

          <FormField
            label="Описание"
            htmlFor={`work-description-${index}`}
            className="work-experience-editor__field"
            labelClassName="work-experience-editor__label"
          >
            <TextArea
              id={`work-description-${index}`}
              className="work-experience-editor__textarea"
              value={item.description ?? ""}
              onChange={(value) => updateItem(index, { description: value })}
              ariaLabel={`Описание места работы ${index + 1}`}
              placeholder="Чем занимались на этом месте..."
            />
          </FormField>
        </div>
      ))}

      <ExtraButton
        className="work-experience-editor__add"
        onClick={() => onChange([...items, createEmptyExperience()])}
      >
        Добавить место работы
      </ExtraButton>
    </div>
  );
};
