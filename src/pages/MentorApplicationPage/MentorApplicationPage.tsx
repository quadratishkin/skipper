import { useRef, useState, type ChangeEvent } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiAttachmentLine,
  RiCloseLine,
} from "react-icons/ri";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  STEPS,
  getCurrentMonth,
  getMaxBirthDate,
  getStep1Errors,
  getStep2Errors,
  getStep3Errors,
  type FormErrors,
  type Step,
} from "./mentorApplicationValidation";
import { Autocomplete } from "../../components/Autocomplete/Autocomplete";
import { TextArea } from "../../components/TextArea/TextArea";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { INDUSTRIES_WITH_SKILLS } from "../../data/industriesWithSkills";
import { getMentorApplicationById } from "../../data/MentorApplicationsData";
import type { WorkExperienceValues } from "../../types/mentorApplication";
import "./MentorApplicationPage.scss";

const createWorkExperience = (id: string): WorkExperienceValues => ({
  id,
  company: "",
  position: "",
  startDate: "",
  endDate: "",
  isCurrentJob: false,
  experience: "",
});

export const MentorApplicationPage = () => {
  const { applicationId } = useParams<{ applicationId?: string }>();
  const navigate = useNavigate();
  const initialApplication = getMentorApplicationById(applicationId);
  const isEditMode = Boolean(applicationId);

  const [step, setStep] = useState<Step>(1);
  const [industry, setIndustry] = useState(initialApplication?.industry ?? "");
  const [birthDate, setBirthDate] = useState(
    initialApplication?.birthDate ?? "",
  );
  const [skills, setSkills] = useState<string[]>(
    () => initialApplication?.skills ?? [],
  );
  const [skillQuery, setSkillQuery] = useState("");
  const [generalExperience, setGeneralExperience] = useState(
    initialApplication?.generalExperience ?? "",
  );
  const [workExperiences, setWorkExperiences] = useState<
    WorkExperienceValues[]
  >(
    () =>
      initialApplication?.workExperiences.map((item) => ({ ...item })) ?? [],
  );
  const [isWorkExperienceOpen, setIsWorkExperienceOpen] = useState(
    () => (initialApplication?.workExperiences.length ?? 0) > 0,
  );
  const [existingFileName, setExistingFileName] = useState<string | null>(
    initialApplication?.fileName ?? null,
  );
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const industriesWithSkills = INDUSTRIES_WITH_SKILLS;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const experienceIdRef = useRef(
    initialApplication && initialApplication.workExperiences.length > 0
      ? Math.max(
          ...initialApplication.workExperiences.map(
            (item) => Number(item.id.replace(/\D/g, "")) || 0,
          ),
        ) + 1
      : 1,
  );

  const maxBirthDate = getMaxBirthDate();
  const currentMonth = getCurrentMonth();
  const selectedIndustry = industriesWithSkills.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills = selectedIndustry?.skills ?? [];
  const normalizedSkillQuery = skillQuery.trim();
  const canCreateCustomSkill =
    Boolean(selectedIndustry) &&
    normalizedSkillQuery.length > 0 &&
    !availableSkills.some(
      (skill) => skill.toLowerCase() === normalizedSkillQuery.toLowerCase(),
    ) &&
    !skills.some(
      (skill) => skill.toLowerCase() === normalizedSkillQuery.toLowerCase(),
    );

  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!(field in prev)) return prev;

      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleNext = () => {
    setStep((current) => (current < 3 ? ((current + 1) as Step) : current));
  };

  const handleBack = () => {
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  };

  const handleStepChange = (nextStep: Step) => {
    setStep(nextStep);
  };

  const handleIndustryUpdate = (value: string) => {
    setIndustry(value);
    clearError("industry");

    if (value !== industry) {
      setSkills([]);
      setSkillQuery("");
      clearError("skills");
    }
  };

  const handleAddSkill = (skill: string) => {
    const normalizedSkill = skill.trim();

    if (!normalizedSkill) return;

    if (
      skills.some(
        (item) => item.toLowerCase() === normalizedSkill.toLowerCase(),
      )
    ) {
      setSkillQuery("");
      return;
    }

    setSkills((prev) => [...prev, normalizedSkill]);
    setSkillQuery("");
    clearError("skills");
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills((prev) => prev.filter((item) => item !== skill));
  };

  const handleAddWorkExperience = () => {
    const id = `experience-${experienceIdRef.current}`;
    experienceIdRef.current += 1;
    setIsWorkExperienceOpen(true);
    setWorkExperiences((prev) => [...prev, createWorkExperience(id)]);
  };

  const handleToggleWorkExperience = () => {
    if (isWorkExperienceOpen) {
      setIsWorkExperienceOpen(false);
      return;
    }

    setIsWorkExperienceOpen(true);
    const id = `experience-${experienceIdRef.current}`;
    experienceIdRef.current += 1;
    setWorkExperiences((prev) =>
      prev.length > 0 ? prev : [createWorkExperience(id)],
    );
  };

  const handleRemoveWorkExperience = (id: string) => {
    if (workExperiences.length === 1) {
      setIsWorkExperienceOpen(false);
    }

    setWorkExperiences((prev) => prev.filter((item) => item.id !== id));
    setErrors((prev) => {
      const next = { ...prev };
      const prefix = `${id}.`;

      Object.keys(next).forEach((key) => {
        if (key.startsWith(prefix)) delete next[key];
      });

      return next;
    });
  };

  const updateWorkExperience = (
    id: string,
    patch: Partial<WorkExperienceValues>,
    errorField?: string,
  ) => {
    setWorkExperiences((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );

    if (errorField) clearError(errorField);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    setExistingFileName(null);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setExistingFileName(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = () => {
    const step1Errors = getStep1Errors(
      industry,
      birthDate,
      industriesWithSkills.map((item) => item.industry),
    );
    const step2Errors = getStep2Errors(skills);
    const step3Errors = getStep3Errors(
      generalExperience,
      isWorkExperienceOpen ? workExperiences : [],
    );

    setErrors({ ...step1Errors, ...step2Errors, ...step3Errors });

    if (Object.keys(step1Errors).length > 0) {
      setStep(1);
      return;
    }

    if (Object.keys(step2Errors).length > 0) {
      setStep(2);
      return;
    }

    if (Object.keys(step3Errors).length > 0) {
      setStep(3);
      return;
    }

    // TODO: заменить на API, когда появится создание/редактирование заявок
    if (isEditMode) {
      toast.success("Изменения сохранены (демо-режим)");
      navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
      return;
    }

    toast.success("Заявка отправлена (демо-режим)");
  };

  return (
    <section className="mentor-application">
      <div className="container">
        <div className="mentor-application__wrapper">
          <div className="mentor-application__head">
            <TitleElem level={1} className="mentor-application__title">
              {isEditMode ? "Редактирование заявки" : "Заявка на менторство"}
            </TitleElem>

            <Link
              to={ROUTES.profile}
              className="mentor-application__close"
              aria-label="Закрыть заявку"
            >
              <RiCloseLine size={24} aria-hidden="true" />
            </Link>
          </div>

          <div className="mentor-application__stepper">
            <span className="mentor-application__step-label">Шаг {step}</span>

            <div
              className="mentor-application__dots"
              aria-label={`Шаг ${step} из ${STEPS.length}`}
            >
              {STEPS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`mentor-application__dot${
                    item === step ? " mentor-application__dot--active" : ""
                  }`}
                  onClick={() => handleStepChange(item)}
                  aria-label={`Перейти к шагу ${item}`}
                  aria-current={item === step ? "step" : undefined}
                />
              ))}
            </div>

            <div className="mentor-application__nav">
              <button
                type="button"
                className="mentor-application__btn"
                onClick={handleBack}
                disabled={step === 1}
                aria-label="Назад"
              >
                <RiArrowLeftSLine
                  size={20}
                  className="mentor-application__btn-icon"
                  aria-hidden="true"
                />
                <span className="mentor-application__btn-text">Назад</span>
              </button>

              <button
                type="button"
                className="mentor-application__btn"
                onClick={handleNext}
                disabled={step === 3}
                aria-label="Вперёд"
              >
                <RiArrowRightSLine
                  size={20}
                  className="mentor-application__btn-icon"
                  aria-hidden="true"
                />
                <span className="mentor-application__btn-text">Вперёд</span>
              </button>
            </div>
          </div>

          <form
            className="mentor-application__form"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit();
            }}
          >
            {step === 1 && (
              <div className="mentor-application__step">
                <div className="mentor-application__field">
                  <label
                    className="mentor-application__label"
                    htmlFor="mentor-industry"
                  >
                    Выберите отрасль
                  </label>

                  <Autocomplete
                    id="mentor-industry"
                    value={industry}
                    options={industriesWithSkills.map((item) => item.industry)}
                    placeholder="Введите название отрасли..."
                    onChange={handleIndustryUpdate}
                    onSelect={handleIndustryUpdate}
                  />

                  {errors.industry && (
                    <span className="mentor-application__error">
                      {errors.industry}
                    </span>
                  )}
                </div>

                <div className="mentor-application__field">
                  <label
                    className="mentor-application__label"
                    htmlFor="mentor-birth-date"
                  >
                    Укажите дату рождения
                  </label>

                  <input
                    id="mentor-birth-date"
                    type="date"
                    className="mentor-application__input"
                    value={birthDate}
                    max={maxBirthDate}
                    onChange={(event) => {
                      setBirthDate(event.target.value);
                      clearError("birthDate");
                    }}
                  />

                  {errors.birthDate && (
                    <span className="mentor-application__error">
                      {errors.birthDate}
                    </span>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mentor-application__step">
                <div className="mentor-application__field">
                  <label
                    className="mentor-application__label"
                    htmlFor="mentor-skill"
                  >
                    Выберите навыки, относящиеся к профессии, которыми вы
                    владеете
                  </label>

                  {selectedIndustry ? (
                    <>
                      <Autocomplete
                        id="mentor-skill"
                        value={skillQuery}
                        options={availableSkills.filter(
                          (option) => !skills.includes(option),
                        )}
                        placeholder="Введите название навыка..."
                        onChange={setSkillQuery}
                        onSelect={handleAddSkill}
                      />

                      {canCreateCustomSkill && (
                        <button
                          type="button"
                          className="mentor-application__add-skill"
                          onClick={() => handleAddSkill(normalizedSkillQuery)}
                        >
                          Добавить навык «{normalizedSkillQuery}»
                        </button>
                      )}

                      {availableSkills.length === 0 && (
                        <DescriptionElem className="mentor-application__hint">
                          Список навыков для этой отрасли пуст — можно добавить
                          свой навык вручную.
                        </DescriptionElem>
                      )}
                    </>
                  ) : (
                    <DescriptionElem className="mentor-application__hint">
                      Сначала выберите отрасль на первом шаге.
                    </DescriptionElem>
                  )}

                  {errors.skills && (
                    <span className="mentor-application__error">
                      {errors.skills}
                    </span>
                  )}

                  {skills.length > 0 && (
                    <div className="mentor-application__chips">
                      {skills.map((skill) => (
                        <span className="mentor-application__chip" key={skill}>
                          {skill}
                          <button
                            type="button"
                            className="mentor-application__chip-remove"
                            onClick={() => handleRemoveSkill(skill)}
                            aria-label={`Удалить навык ${skill}`}
                          >
                            <RiCloseLine size={14} aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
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
                    className="mentor-application__textarea"
                    value={generalExperience}
                    ariaLabel="Укажите опыт"
                    placeholder="Расскажите об опыте, обучении, курсах или проектах по направлению..."
                    onChange={(value) => {
                      setGeneralExperience(value);
                      clearError("generalExperience");
                    }}
                  />

                  {errors.generalExperience && (
                    <span className="mentor-application__error">
                      {errors.generalExperience}
                    </span>
                  )}
                </div>

                <div className="mentor-application__work-section">
                  <div className="mentor-application__work-head">
                    <div>
                      <span className="mentor-application__label">
                        Места работы
                      </span>
                      <DescriptionElem className="mentor-application__hint">
                        Если у вас имеется опыт работы, укажите его здесь.
                      </DescriptionElem>
                    </div>

                    <button
                      type="button"
                      className="mentor-application__toggle-experience"
                      onClick={handleToggleWorkExperience}
                    >
                      {isWorkExperienceOpen
                        ? "Скрыть"
                        : "Добавить место работы"}
                    </button>
                  </div>

                  {isWorkExperienceOpen && (
                    <>
                      {workExperiences.map((item, index) => {
                        const prefix = item.id;

                        return (
                          <div
                            key={item.id}
                            className={`mentor-application__experience${
                              workExperiences.length > 1
                                ? " mentor-application__experience--multiple"
                                : ""
                            }`}
                          >
                            {workExperiences.length > 1 && (
                              <div className="mentor-application__experience-head">
                                <span className="mentor-application__experience-title">
                                  Место работы {index + 1}
                                </span>
                                <button
                                  type="button"
                                  className="mentor-application__experience-remove"
                                  onClick={() =>
                                    handleRemoveWorkExperience(item.id)
                                  }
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
                                  updateWorkExperience(
                                    item.id,
                                    { company: event.target.value },
                                    `${prefix}.company`,
                                  )
                                }
                              />

                              {errors[`${prefix}.company`] && (
                                <span className="mentor-application__error">
                                  {errors[`${prefix}.company`]}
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
                                  <input
                                    type="month"
                                    className="mentor-application__input"
                                    value={item.startDate}
                                    max={currentMonth}
                                    onChange={(event) =>
                                      updateWorkExperience(
                                        item.id,
                                        { startDate: event.target.value },
                                        `${prefix}.startDate`,
                                      )
                                    }
                                  />
                                </label>

                                <label className="mentor-application__period-field">
                                  <span className="mentor-application__period-label">
                                    Конец работы
                                  </span>
                                  <input
                                    type="month"
                                    className="mentor-application__input"
                                    value={item.endDate}
                                    min={item.startDate || undefined}
                                    max={currentMonth}
                                    disabled={item.isCurrentJob}
                                    onChange={(event) =>
                                      updateWorkExperience(
                                        item.id,
                                        { endDate: event.target.value },
                                        `${prefix}.endDate`,
                                      )
                                    }
                                  />
                                </label>

                                <label className="mentor-application__checkbox">
                                  <input
                                    type="checkbox"
                                    checked={item.isCurrentJob}
                                    onChange={(event) => {
                                      const isCurrentJob = event.target.checked;

                                      updateWorkExperience(
                                        item.id,
                                        {
                                          isCurrentJob,
                                          ...(isCurrentJob
                                            ? { endDate: "" }
                                            : {}),
                                        },
                                        `${prefix}.endDate`,
                                      );
                                    }}
                                  />
                                  Работаю сейчас
                                </label>
                              </div>

                              {(errors[`${prefix}.startDate`] ||
                                errors[`${prefix}.endDate`]) && (
                                <span className="mentor-application__error">
                                  {errors[`${prefix}.startDate`] ??
                                    errors[`${prefix}.endDate`]}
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
                                  updateWorkExperience(
                                    item.id,
                                    { position: event.target.value },
                                    `${prefix}.position`,
                                  )
                                }
                              />

                              {errors[`${prefix}.position`] && (
                                <span className="mentor-application__error">
                                  {errors[`${prefix}.position`]}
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
                                className="mentor-application__textarea"
                                value={item.experience}
                                ariaLabel="Опишите опыт и чем занимались"
                                placeholder="Введите текст..."
                                onChange={(value) =>
                                  updateWorkExperience(item.id, {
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
                        onClick={handleAddWorkExperience}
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
                    onChange={handleFileChange}
                  />

                  <div className="mentor-application__file">
                    <label
                      htmlFor="mentor-file"
                      className="mentor-application__file-label"
                    >
                      <RiAttachmentLine size={18} aria-hidden="true" />
                      Прикрепить файл
                    </label>

                    {(file || existingFileName) && (
                      <span className="mentor-application__file-name">
                        <span className="mentor-application__file-title">
                          {file?.name ?? existingFileName}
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
                    Если есть документы, подтверждающие навыки, вы можете их
                    прикрепить.
                  </DescriptionElem>
                </div>
              </div>
            )}

            <div className="mentor-application__submit">
              {isEditMode && (
                <button
                  type="button"
                  className="mentor-application__btn mentor-application__btn--secondary"
                  onClick={() =>
                    navigate(ROUTES.profile, {
                      state: { profileTab: "mentorship" },
                    })
                  }
                >
                  Отмена
                </button>
              )}

              <button
                type="submit"
                className="mentor-application__btn mentor-application__btn--submit"
              >
                {isEditMode ? "Редактировать" : "Оставить заявку"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
