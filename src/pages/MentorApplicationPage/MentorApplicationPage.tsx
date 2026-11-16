import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiAttachmentLine,
  RiCloseLine,
} from "react-icons/ri";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  STEPS,
  getCurrentMonth,
  getStep1Errors,
  getStep2Errors,
  getStep3Errors,
  type FormErrors,
  type Step,
} from "./mentorApplicationValidation";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  createMentorApplication,
  deleteMentorApplication,
  getMentorApplication,
  updateMentorApplication,
  type MentorApplicationStatus,
  type UpdateMentorApplicationPayload,
} from "../../api/mentorApplications";
import { CalendarInput } from "../../components/CalendarInput/CalendarInput";
import { ExtraButton, MainActiveButton } from "../../components/FormButtons";
import { IndustrySelect } from "../../components/IndustrySelect/IndustrySelect";
import { SkillSelect } from "../../components/SkillSelect/SkillSelect";
import { TextArea } from "../../components/TextArea/TextArea";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../../data/industriesWithSkills";
import { getMentorApplicationById } from "../../data/MentorApplicationsData";
import { PROFILE_MENTOR_REQUESTS } from "../../data/ProfileData";
import { USE_MOCKS } from "../../mocks";
import type {
  MentorApplicationFormState,
  WorkExperienceValues,
} from "../../types/mentorApplication";
import { toMentorApplicationFormState } from "../../utils/mentorApplication";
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
  const location = useLocation();
  const initialApplication = USE_MOCKS
    ? getMentorApplicationById(applicationId)
    : null;
  const initialMockRequest =
    USE_MOCKS && applicationId
      ? PROFILE_MENTOR_REQUESTS.find(
          (request) => request.id === Number(applicationId),
        )
      : undefined;
  const draft = location.state as MentorApplicationFormState | null;
  const isEditMode = Boolean(applicationId);
  const applicationIdNumber = Number(applicationId);
  const isValidApplicationId =
    Number.isInteger(applicationIdNumber) && applicationIdNumber > 0;
  const initialIndustry = draft?.industry ?? initialApplication?.industry ?? "";
  const initialBirthDate =
    draft?.birthDate ?? initialApplication?.birthDate ?? "";
  const initialSkills = draft?.skills ?? initialApplication?.skills ?? [];
  const initialGeneralExperience =
    draft?.generalExperience ?? initialApplication?.generalExperience ?? "";
  const initialWorkExperiences =
    draft?.workExperiences ?? initialApplication?.workExperiences ?? [];
  const initialFileName = draft ? null : (initialApplication?.fileName ?? null);

  const [step, setStep] = useState<Step>(1);
  const [industry, setIndustry] = useState(initialIndustry);
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [skills, setSkills] = useState<string[]>(() => initialSkills);
  const [skillQuery, setSkillQuery] = useState("");
  const [generalExperience, setGeneralExperience] = useState(
    initialGeneralExperience,
  );
  const [workExperiences, setWorkExperiences] = useState<
    WorkExperienceValues[]
  >(() => initialWorkExperiences.map((item) => ({ ...item })));
  const [isWorkExperienceOpen, setIsWorkExperienceOpen] = useState(
    () => initialWorkExperiences.length > 0,
  );
  const [existingFileName, setExistingFileName] = useState<string | null>(
    initialFileName,
  );
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationStatus, setApplicationStatus] =
    useState<MentorApplicationStatus | null>(
      initialMockRequest?.status ?? null,
    );
  const [adminComment, setAdminComment] = useState(
    initialMockRequest?.adminComment ?? "",
  );
  const [isApplicationLoading, setIsApplicationLoading] = useState(
    isEditMode && !USE_MOCKS && isValidApplicationId,
  );
  const industriesWithSkills = INDUSTRIES_WITH_SKILLS_DATA;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const submitInFlightRef = useRef(false);
  const experienceIdRef = useRef(
    initialWorkExperiences.length > 0
      ? Math.max(
          ...initialWorkExperiences.map(
            (item) => Number(item.id.replace(/\D/g, "")) || 0,
          ),
        ) + 1
      : 1,
  );

  const currentMonth = getCurrentMonth();
  const selectedIndustry = industriesWithSkills.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills =
    selectedIndustry?.skills.map((skill) => skill.name) ?? [];

  useEffect(() => {
    if (!isEditMode || USE_MOCKS) return;

    if (!isValidApplicationId) {
      toast.error("Некорректный ID заявки");
      return;
    }

    let isCancelled = false;

    const loadApplication = async () => {
      setIsApplicationLoading(true);

      try {
        const application = await getMentorApplication(applicationIdNumber);

        if (isCancelled) return;

        if (application.status !== "new" && application.status !== "rejected") {
          toast.error("В текущем статусе редактирование запрещено");
          navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
          return;
        }

        setApplicationStatus(application.status);
        setAdminComment(application.comment ?? "");

        const formState = toMentorApplicationFormState(application);

        setIndustry(formState.industry);
        setSkills(formState.skills);
        setGeneralExperience(formState.generalExperience ?? "");
        setWorkExperiences(formState.workExperiences);
        setIsWorkExperienceOpen(formState.workExperiences.length > 0);
        experienceIdRef.current =
          formState.workExperiences.length > 0
            ? Math.max(
                ...formState.workExperiences.map(
                  (item) => Number(item.id.replace(/\D/g, "")) || 0,
                ),
              ) + 1
            : 1;
      } catch (error) {
        if (!isCancelled) {
          toast.error(getApiErrorMessage(error, "Не удалось загрузить заявку"));
        }
      } finally {
        if (!isCancelled) setIsApplicationLoading(false);
      }
    };

    void loadApplication();

    return () => {
      isCancelled = true;
    };
  }, [applicationIdNumber, isEditMode, isValidApplicationId, navigate]);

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

  const handleBirthDateChange = (value: string) => {
    setBirthDate(value);

    const nextErrors = getStep1Errors(
      industry,
      value,
      industriesWithSkills.map((item) => item.industry),
    );

    setErrors((prev) => {
      const next = { ...prev };

      if (nextErrors.birthDate) {
        next.birthDate = nextErrors.birthDate;
      } else {
        delete next.birthDate;
      }

      return next;
    });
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

  const handleSubmit = async () => {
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

    const currentIndustry = industriesWithSkills.find(
      (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
    );

    if (!currentIndustry) {
      setErrors({ industry: "Выберите отрасль из списка" });
      setStep(1);
      return;
    }

    const industryId = currentIndustry.id;

    const skillIds = skills
      .map(
        (skill) =>
          currentIndustry.skills.find(
            (option) =>
              option.name.toLowerCase() === skill.trim().toLowerCase(),
          )?.id,
      )
      .filter((id): id is number => typeof id === "number");

    if (skillIds.length !== skills.length) {
      setErrors({ skills: "Выберите навыки из списка" });
      setStep(2);
      return;
    }

    const details: UpdateMentorApplicationPayload = {
      industry_id: industryId,
      skill_ids: skillIds,
      date_of_birth: birthDate,
      applicant_comment: generalExperience.trim(),
      work_experience: (isWorkExperienceOpen ? workExperiences : []).map(
        ({
          company,
          position,
          startDate,
          endDate,
          isCurrentJob,
          experience,
        }) => ({
          company_name: company.trim(),
          position: position.trim(),
          start_date: startDate,
          end_date: isCurrentJob ? null : endDate || null,
          description: experience.trim() || null,
        }),
      ),
    };

    const createPayload = {
      ...details,
      date_of_birth: birthDate,
      applicant_comment: generalExperience.trim(),
    };

    if (submitInFlightRef.current) return;

    try {
      submitInFlightRef.current = true;
      setIsSubmitting(true);

      if (isEditMode) {
        if (USE_MOCKS) {
          toast.success(
            applicationStatus === "rejected"
              ? "Заявка отправлена повторно (демо-режим)"
              : "Изменения сохранены (демо-режим)",
          );
        } else {
          if (!isValidApplicationId) {
            toast.error("Некорректный ID заявки");
            return;
          }

          if (applicationStatus === "rejected") {
            await deleteMentorApplication(applicationIdNumber);
            await createMentorApplication(createPayload);
            toast.success("Отклонённая заявка удалена, новая отправлена");
          } else {
            await updateMentorApplication(applicationIdNumber, details);
            toast.success("Изменения сохранены");
          }
        }
      } else {
        if (!USE_MOCKS) {
          await createMentorApplication(createPayload);
        }

        toast.success(
          USE_MOCKS ? "Заявка отправлена (демо-режим)" : "Заявка отправлена",
        );
      }

      navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          isEditMode
            ? "Не удалось сохранить изменения"
            : "Не удалось отправить заявку",
        ),
      );
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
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
              <MainActiveButton
                className="mentor-application__nav-btn"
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
              </MainActiveButton>

              <MainActiveButton
                className="mentor-application__nav-btn"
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
              </MainActiveButton>
            </div>
          </div>

          <form
            className="mentor-application__form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit();
            }}
          >
            {step === 1 && (
              <div className="mentor-application__step">
                {applicationStatus === "rejected" && (
                  <div className="mentor-application__rejection">
                    <h2 className="mentor-application__rejection-title">
                      Что неверно
                    </h2>
                    <p className="mentor-application__rejection-text">
                      {adminComment || "Администратор не оставил комментарий."}
                    </p>
                  </div>
                )}

                <div className="mentor-application__field">
                  <label
                    className="mentor-application__label"
                    htmlFor="mentor-industry"
                  >
                    Выберите отрасль
                  </label>

                  <IndustrySelect
                    id="mentor-industry"
                    value={industry}
                    onChange={handleIndustryUpdate}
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

                  <CalendarInput
                    id="mentor-birth-date"
                    mode="date"
                    className="mentor-application__input"
                    value={birthDate}
                    onChange={handleBirthDateChange}
                    ariaLabel="Дата рождения"
                    showDropdowns
                    placeholder="дд.мм.гггг"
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
                      <SkillSelect
                        id="mentor-skill"
                        query={skillQuery}
                        options={availableSkills}
                        selected={skills}
                        onQueryChange={setSkillQuery}
                        onSelectedChange={(nextSkills) => {
                          setSkills(nextSkills);
                          clearError("skills");
                        }}
                      />

                      {availableSkills.length === 0 && (
                        <DescriptionElem className="mentor-application__hint">
                          Для этой отрасли пока нет доступных навыков.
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
                    value={generalExperience}
                    ariaLabel="Укажите опыт"
                    ariaInvalid={Boolean(errors.generalExperience)}
                    ariaDescribedBy={
                      errors.generalExperience
                        ? "mentor-general-experience-error"
                        : undefined
                    }
                    placeholder="Расскажите об опыте, обучении, курсах или проектах по направлению..."
                    onChange={(value) => {
                      setGeneralExperience(value);
                      clearError("generalExperience");
                    }}
                  />

                  {errors.generalExperience && (
                    <span
                      id="mentor-general-experience-error"
                      className="mentor-application__error"
                    >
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
                                  <CalendarInput
                                    id={`${prefix}-start-date`}
                                    mode="month"
                                    className="mentor-application__input"
                                    value={item.startDate}
                                    max={currentMonth}
                                    onChange={(value) =>
                                      updateWorkExperience(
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
                                    max={currentMonth}
                                    disabled={item.isCurrentJob}
                                    onChange={(value) =>
                                      updateWorkExperience(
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
                <ExtraButton
                  onClick={() =>
                    navigate(ROUTES.profile, {
                      state: { profileTab: "mentorship" },
                    })
                  }
                >
                  Отмена
                </ExtraButton>
              )}

              <MainActiveButton
                type="submit"
                disabled={isSubmitting || isApplicationLoading}
              >
                {isSubmitting
                  ? "Отправка..."
                  : isApplicationLoading
                    ? "Загрузка..."
                    : isEditMode
                      ? "Редактировать"
                      : "Оставить заявку"}
              </MainActiveButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
