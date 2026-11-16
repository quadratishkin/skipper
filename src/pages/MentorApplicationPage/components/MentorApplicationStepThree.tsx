import { useRef } from "react";
import { RiAttachmentLine, RiCloseLine } from "react-icons/ri";

import { CalendarInput } from "../../../components/ui/CalendarInput/CalendarInput";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import type { MentorApplicationForm } from "../useMentorApplicationForm";

type StepThreeProps = {
  form: MentorApplicationForm;
};

export const MentorApplicationStepThree = ({ form }: StepThreeProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRemoveFile = () => {
    form.handleRemoveFile();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="mentor-application__step">
      <div className="mentor-application__field">
        <label
          className="mentor-application__label"
          htmlFor="mentor-general-experience"
        >
          Укажите опыт
        </label>

        <TextArea
          id="mentor-general-experience"
          value={form.generalExperience}
          ariaLabel="Укажите опыт"
          ariaInvalid={Boolean(form.errors.generalExperience)}
          ariaDescribedBy={
            form.errors.generalExperience
              ? "mentor-general-experience-error"
              : undefined
          }
          placeholder="Расскажите об опыте, обучении, курсах или проектах по направлению..."
          onChange={(value) => {
            form.setGeneralExperience(value);
            form.clearError("generalExperience");
          }}
        />

        {form.errors.generalExperience && (
          <span
            id="mentor-general-experience-error"
            className="mentor-application__error"
          >
            {form.errors.generalExperience}
          </span>
        )}
      </div>

      <div className="mentor-application__work-section">
        <div className="mentor-application__work-head">
          <div>
            <span className="mentor-application__label">Места работы</span>
            <DescriptionElem className="mentor-application__hint">
              Если у вас имеется опыт работы, укажите его здесь.
            </DescriptionElem>
          </div>

          <button
            type="button"
            className="mentor-application__toggle-experience"
            onClick={form.handleToggleWorkExperience}
          >
            {form.isWorkExperienceOpen ? "Скрыть" : "Добавить место работы"}
          </button>
        </div>

        {form.isWorkExperienceOpen && (
          <>
            {form.workExperiences.map((item, index) => {
              const prefix = item.id;

              return (
                <div
                  key={item.id}
                  className={`mentor-application__experience${
                    form.workExperiences.length > 1
                      ? " mentor-application__experience--multiple"
                      : ""
                  }`}
                >
                  {form.workExperiences.length > 1 && (
                    <div className="mentor-application__experience-head">
                      <span className="mentor-application__experience-title">
                        Место работы {index + 1}
                      </span>
                      <button
                        type="button"
                        className="mentor-application__experience-remove"
                        onClick={() => form.handleRemoveWorkExperience(item.id)}
                      >
                        Удалить
                      </button>
                    </div>
                  )}

                  <div className="mentor-application__field">
                    <label
                      className="mentor-application__label"
                      htmlFor={`${prefix}-company`}
                    >
                      Укажите место работы
                    </label>

                    <input
                      id={`${prefix}-company`}
                      type="text"
                      className="mentor-application__input"
                      value={item.company}
                      placeholder="Например: Яндекс"
                      onChange={(event) =>
                        form.updateWorkExperience(
                          item.id,
                          { company: event.target.value },
                          `${prefix}.company`,
                        )
                      }
                    />

                    {form.errors[`${prefix}.company`] && (
                      <span className="mentor-application__error">
                        {form.errors[`${prefix}.company`]}
                      </span>
                    )}
                  </div>

                  <div className="mentor-application__field">
                    <span className="mentor-application__label">
                      Укажите период
                    </span>

                    <div className="mentor-application__period">
                      <label className="mentor-application__period-field">
                        <span className="mentor-application__period-label">
                          Начало работы
                        </span>
                        <CalendarInput
                          id={`${prefix}-start-date`}
                          mode="month"
                          className="mentor-application__input"
                          value={item.startDate}
                          max={form.currentMonth}
                          onChange={(value) =>
                            form.updateWorkExperience(
                              item.id,
                              { startDate: value },
                              `${prefix}.startDate`,
                            )
                          }
                          ariaLabel="Начало работы"
                          placeholder="мм.гггг"
                        />
                      </label>

                      <label className="mentor-application__period-field">
                        <span className="mentor-application__period-label">
                          Конец работы
                        </span>
                        <CalendarInput
                          id={`${prefix}-end-date`}
                          mode="month"
                          className="mentor-application__input"
                          value={item.endDate}
                          min={item.startDate || undefined}
                          max={form.currentMonth}
                          disabled={item.isCurrentJob}
                          onChange={(value) =>
                            form.updateWorkExperience(
                              item.id,
                              { endDate: value },
                              `${prefix}.endDate`,
                            )
                          }
                          ariaLabel="Окончание работы"
                          placeholder="мм.гггг"
                        />
                      </label>

                      <label className="mentor-application__checkbox">
                        <input
                          type="checkbox"
                          checked={item.isCurrentJob}
                          onChange={(event) => {
                            const isCurrentJob = event.target.checked;

                            form.updateWorkExperience(
                              item.id,
                              {
                                isCurrentJob,
                                ...(isCurrentJob ? { endDate: "" } : {}),
                              },
                              `${prefix}.endDate`,
                            );
                          }}
                        />
                        Работаю сейчас
                      </label>
                    </div>

                    {(form.errors[`${prefix}.startDate`] ||
                      form.errors[`${prefix}.endDate`]) && (
                      <span className="mentor-application__error">
                        {form.errors[`${prefix}.startDate`] ??
                          form.errors[`${prefix}.endDate`]}
                      </span>
                    )}
                  </div>

                  <div className="mentor-application__field">
                    <label
                      className="mentor-application__label"
                      htmlFor={`${prefix}-position`}
                    >
                      Укажите должность
                    </label>

                    <input
                      id={`${prefix}-position`}
                      type="text"
                      className="mentor-application__input"
                      value={item.position}
                      placeholder="Например: Senior Frontend Developer"
                      onChange={(event) =>
                        form.updateWorkExperience(
                          item.id,
                          { position: event.target.value },
                          `${prefix}.position`,
                        )
                      }
                    />

                    {form.errors[`${prefix}.position`] && (
                      <span className="mentor-application__error">
                        {form.errors[`${prefix}.position`]}
                      </span>
                    )}
                  </div>

                  <div className="mentor-application__field">
                    <label
                      className="mentor-application__label"
                      htmlFor={`${prefix}-experience`}
                    >
                      Опишите опыт и чем занимались
                    </label>

                    <TextArea
                      id={`${prefix}-experience`}
                      value={item.experience}
                      ariaLabel="Опишите опыт и чем занимались"
                      placeholder="Введите текст..."
                      onChange={(value) =>
                        form.updateWorkExperience(item.id, {
                          experience: value,
                        })
                      }
                    />
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              className="mentor-application__add-experience"
              onClick={form.handleAddWorkExperience}
            >
              + Добавить ещё место работы
            </button>
          </>
        )}
      </div>

      <div className="mentor-application__field">
        <input
          ref={fileInputRef}
          id="mentor-file"
          type="file"
          className="visually-hidden"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
          onChange={form.handleFileChange}
        />

        <div className="mentor-application__file">
          <label
            htmlFor="mentor-file"
            className="mentor-application__file-label"
          >
            <RiAttachmentLine size={18} aria-hidden="true" />
            Прикрепить файл
          </label>

          {(form.certificateFile || form.existingFileName) && (
            <span className="mentor-application__file-name">
              <span className="mentor-application__file-title">
                {form.certificateFile?.name ?? form.existingFileName}
              </span>
              <button
                type="button"
                className="mentor-application__file-remove"
                onClick={handleRemoveFile}
                aria-label="Удалить файл"
              >
                <RiCloseLine size={14} aria-hidden="true" />
              </button>
            </span>
          )}
        </div>

        <DescriptionElem className="mentor-application__hint">
          Если есть документы, подтверждающие навыки, вы можете их прикрепить.
        </DescriptionElem>
      </div>
    </div>
  );
};
