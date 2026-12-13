import { WorkPeriodFields } from "../../../components/domain/WorkPeriodFields/WorkPeriodFields";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import type { MentorApplicationForm } from "../useMentorApplicationForm";
import { MentorApplicationAttachments } from "./MentorApplicationAttachments";

type StepThreeProps = {
  form: MentorApplicationForm;
};

export const MentorApplicationStepThree = ({ form }: StepThreeProps) => {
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

                  <WorkPeriodFields
                    idPrefix={`${prefix}-period`}
                    startDate={item.startDate}
                    endDate={item.endDate}
                    isCurrentJob={item.isCurrentJob}
                    currentMonth={form.currentMonth}
                    ariaLabelPrefix={`Место работы ${index + 1}`}
                    onChange={(patch) => {
                      form.updateWorkExperience(
                        item.id,
                        {
                          ...(patch.startDate !== undefined
                            ? { startDate: patch.startDate }
                            : {}),
                          ...(patch.endDate !== undefined
                            ? { endDate: patch.endDate }
                            : {}),
                          ...(patch.isCurrentJob !== undefined
                            ? { isCurrentJob: patch.isCurrentJob }
                            : {}),
                        },
                        patch.startDate !== undefined
                          ? `${prefix}.startDate`
                          : patch.endDate !== undefined ||
                              patch.isCurrentJob !== undefined
                            ? `${prefix}.endDate`
                            : undefined,
                      );
                    }}
                    errors={{
                      startDate: form.errors[`${prefix}.startDate`],
                      endDate: form.errors[`${prefix}.endDate`],
                    }}
                  />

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

      <MentorApplicationAttachments form={form} />
    </div>
  );
};
