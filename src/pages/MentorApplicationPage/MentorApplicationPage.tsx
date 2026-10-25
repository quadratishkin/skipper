import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiAttachmentLine,
  RiCloseLine,
} from "react-icons/ri";
import { Link } from "react-router";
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
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  getIndustriesWithSkills,
  type IndustryWithSkills,
} from "../../api/dictionaries";
import { Autocomplete } from "../../components/Autocomplete/Autocomplete";
import { TextArea } from "../../components/TextArea/TextArea";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import "./MentorApplicationPage.scss";

export const MentorApplicationPage = () => {
  const [step, setStep] = useState<Step>(1);
  const [industry, setIndustry] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillQuery, setSkillQuery] = useState("");
  const [company, setCompany] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrentJob, setIsCurrentJob] = useState(false);
  const [position, setPosition] = useState("");
  const [experience, setExperience] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [industriesWithSkills, setIndustriesWithSkills] = useState<
    IndustryWithSkills[]
  >([]);
  const [isDictionariesLoading, setIsDictionariesLoading] = useState(true);
  const [dictionariesError, setDictionariesError] = useState<string | null>(
    null,
  );
  const [dictionariesReloadKey, setDictionariesReloadKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxBirthDate = getMaxBirthDate();
  const currentMonth = getCurrentMonth();
  const selectedIndustry = industriesWithSkills.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills = selectedIndustry?.skills ?? [];

  useEffect(() => {
    let isCancelled = false;

    const loadDictionaries = async () => {
      setIsDictionariesLoading(true);
      setDictionariesError(null);

      try {
        const items = await getIndustriesWithSkills();

        if (!isCancelled) {
          setIndustriesWithSkills(items);
        }
      } catch (error) {
        if (!isCancelled) {
          setDictionariesError(
            getApiErrorMessage(error, "Не удалось загрузить справочники"),
          );
        }
      } finally {
        if (!isCancelled) setIsDictionariesLoading(false);
      }
    };

    loadDictionaries();

    return () => {
      isCancelled = true;
    };
  }, [dictionariesReloadKey]);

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
    if (skills.includes(skill)) {
      setSkillQuery("");
      return;
    }

    setSkills((prev) => [...prev, skill]);
    setSkillQuery("");
    clearError("skills");
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills((prev) => prev.filter((item) => item !== skill));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
  };

  const handleRemoveFile = () => {
    setFile(null);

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
    const step3Errors = getStep3Errors({
      company,
      position,
      startDate,
      endDate,
      isCurrentJob,
    });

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

    // TODO: заменить на API, когда появится создание заявок на менторство
    toast.success("Заявка отправлена (демо-режим)");
  };

  return (
    <section className="mentor-application">
      <div className="container">
        <div className="mentor-application__wrapper">
          <div className="mentor-application__head">
            <TitleElem level={1} className="mentor-application__title">
              Заявка на менторство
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

          {isDictionariesLoading && (
            <DescriptionElem className="mentor-application__load-hint">
              Загрузка отраслей и навыков…
            </DescriptionElem>
          )}

          {dictionariesError && (
            <div className="mentor-application__load-error" role="alert">
              <DescriptionElem className="mentor-application__error">
                {dictionariesError}
              </DescriptionElem>
              <button
                type="button"
                className="mentor-application__retry"
                onClick={() =>
                  setDictionariesReloadKey((current) => current + 1)
                }
              >
                Повторить
              </button>
            </div>
          )}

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

                  {selectedIndustry && availableSkills.length > 0 ? (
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
                  ) : (
                    <DescriptionElem className="mentor-application__hint">
                      {selectedIndustry
                        ? "Для этой отрасли пока нет навыков."
                        : "Сначала выберите отрасль на первом шаге."}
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
                    htmlFor="mentor-company"
                  >
                    Укажите место работы
                  </label>

                  <input
                    id="mentor-company"
                    type="text"
                    className="mentor-application__input"
                    value={company}
                    placeholder="Например: Яндекс"
                    onChange={(event) => {
                      setCompany(event.target.value);
                      clearError("company");
                    }}
                  />

                  {errors.company && (
                    <span className="mentor-application__error">
                      {errors.company}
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
                        value={startDate}
                        max={currentMonth}
                        onChange={(event) => {
                          setStartDate(event.target.value);
                          clearError("startDate");
                        }}
                      />
                    </label>

                    <label className="mentor-application__period-field">
                      <span className="mentor-application__period-label">
                        Конец работы
                      </span>
                      <input
                        type="month"
                        className="mentor-application__input"
                        value={endDate}
                        min={startDate || undefined}
                        max={currentMonth}
                        disabled={isCurrentJob}
                        onChange={(event) => {
                          setEndDate(event.target.value);
                          clearError("endDate");
                        }}
                      />
                    </label>

                    <label className="mentor-application__checkbox">
                      <input
                        type="checkbox"
                        checked={isCurrentJob}
                        onChange={(event) => {
                          setIsCurrentJob(event.target.checked);

                          if (event.target.checked) {
                            setEndDate("");
                            clearError("endDate");
                          }
                        }}
                      />
                      Работаю сейчас
                    </label>
                  </div>

                  {(errors.startDate || errors.endDate) && (
                    <span className="mentor-application__error">
                      {errors.startDate ?? errors.endDate}
                    </span>
                  )}
                </div>

                <div className="mentor-application__field">
                  <label
                    className="mentor-application__label"
                    htmlFor="mentor-position"
                  >
                    Укажите должность
                  </label>

                  <input
                    id="mentor-position"
                    type="text"
                    className="mentor-application__input"
                    value={position}
                    placeholder="Например: Senior Frontend Developer"
                    onChange={(event) => {
                      setPosition(event.target.value);
                      clearError("position");
                    }}
                  />

                  {errors.position && (
                    <span className="mentor-application__error">
                      {errors.position}
                    </span>
                  )}
                </div>

                <div className="mentor-application__field">
                  <label
                    className="mentor-application__label"
                    htmlFor="mentor-experience"
                  >
                    Опишите опыт и чем занимались
                  </label>

                  <TextArea
                    id="mentor-experience"
                    className="mentor-application__textarea"
                    value={experience}
                    ariaLabel="Опишите опыт и чем занимались"
                    placeholder="Введите текст..."
                    onChange={setExperience}
                  />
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

                    {file && (
                      <span className="mentor-application__file-name">
                        <span className="mentor-application__file-title">
                          {file.name}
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
              <button
                type="submit"
                className="mentor-application__btn mentor-application__btn--submit"
              >
                Оставить заявку
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
