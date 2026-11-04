import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { RiCloseLine } from "react-icons/ri";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  createRequestSchema,
  type CreateRequestForm,
} from "./createRequestSchema";
import { Autocomplete } from "../../components/Autocomplete/Autocomplete";
import { ExtraButton, MainActiveButton } from "../../components/FormButtons";
import { TextArea } from "../../components/TextArea/TextArea";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { INDUSTRIES_WITH_SKILLS } from "../../data/industriesWithSkills";
import {
  addMenteeRequest,
  createMenteeRequest,
  getMenteeRequestById,
  updateMenteeRequest,
} from "../../data/MenteeRequestsData";
import { useAuth } from "../../hooks/useAuth";
import "./CreateRequestPage.scss";

const getToday = () => new Date().toISOString().slice(0, 10);

export const CreateRequestPage = () => {
  const navigate = useNavigate();
  const { requestId } = useParams<{ requestId?: string }>();
  const { user } = useAuth();
  const existingRequest =
    requestId && user ? getMenteeRequestById(user.id, requestId) : null;
  const isEditMode = Boolean(existingRequest);

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateRequestForm>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      title: existingRequest?.title ?? "",
      industry: existingRequest?.industry ?? "",
      description: existingRequest?.description ?? "",
      deadline: existingRequest?.deadline ?? "",
      budgetFrom:
        existingRequest?.budgetFrom != null
          ? String(existingRequest.budgetFrom)
          : "",
      budgetTo:
        existingRequest?.budgetTo != null
          ? String(existingRequest.budgetTo)
          : "",
      budgetUnknown: existingRequest?.budgetUnknown ?? false,
    },
  });

  const [hasNoDeadline, setHasNoDeadline] = useState(() =>
    Boolean(existingRequest && !existingRequest.deadline),
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    () => existingRequest?.skills ?? [],
  );
  const [skillQuery, setSkillQuery] = useState("");
  const industry = useWatch({ control, name: "industry" });
  const budgetUnknown = useWatch({ control, name: "budgetUnknown" });
  const industryOptions = INDUSTRIES_WITH_SKILLS.map((item) => item.industry);
  const selectedIndustry = INDUSTRIES_WITH_SKILLS.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills = selectedIndustry?.skills ?? [];
  const normalizedSkillQuery = skillQuery.trim();
  const canCreateCustomSkill =
    normalizedSkillQuery.length > 0 &&
    !availableSkills.some(
      (skill) => skill.toLowerCase() === normalizedSkillQuery.toLowerCase(),
    ) &&
    !selectedSkills.some(
      (skill) => skill.toLowerCase() === normalizedSkillQuery.toLowerCase(),
    );

  const handleAddSkill = (skill: string) => {
    const normalizedSkill = skill.trim();

    if (!normalizedSkill) return;

    if (
      selectedSkills.some(
        (item) => item.toLowerCase() === normalizedSkill.toLowerCase(),
      )
    ) {
      setSkillQuery("");
      return;
    }

    setSelectedSkills((prev) => [...prev, normalizedSkill]);
    setSkillQuery("");
  };

  const handleRemoveSkill = (skill: string) => {
    setSelectedSkills((prev) => prev.filter((item) => item !== skill));
  };

  const onSubmit = (values: CreateRequestForm) => {
    if (!user) return;

    const budgetFrom =
      !values.budgetUnknown && values.budgetFrom?.trim()
        ? Number(values.budgetFrom)
        : undefined;
    const budgetTo =
      !values.budgetUnknown && values.budgetTo?.trim()
        ? Number(values.budgetTo)
        : undefined;

    const request = createMenteeRequest({
      title: values.title.trim(),
      industry: values.industry.trim(),
      skills: selectedSkills,
      description: values.description.trim(),
      deadline: !hasNoDeadline && values.deadline ? values.deadline : undefined,
      budgetFrom,
      budgetTo,
      budgetUnknown:
        values.budgetUnknown ||
        (budgetFrom === undefined && budgetTo === undefined),
    });

    if (existingRequest) {
      updateMenteeRequest(user.id, {
        ...request,
        id: existingRequest.id,
        createdAt: existingRequest.createdAt,
      });
      toast.success("Заявка обновлена");
    } else {
      addMenteeRequest(user.id, request);
      toast.success("Заявка создана");
    }

    navigate(ROUTES.profile, { state: { profileTab: "requests" } });
  };

  if (requestId && !existingRequest) {
    return (
      <section className="create-request">
        <div className="container">
          <div className="create-request__wrapper">
            <TitleElem level={1} className="create-request__title">
              Заявка не найдена
            </TitleElem>
            <MainActiveButton
              onClick={() =>
                navigate(ROUTES.profile, { state: { profileTab: "requests" } })
              }
            >
              К моим заявкам
            </MainActiveButton>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="create-request">
      <div className="container">
        <div className="create-request__wrapper">
          <TitleElem level={1} className="create-request__title">
            {isEditMode ? "Редактирование заявки" : "Создание заявки"}
          </TitleElem>

          <form
            className="create-request__form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="create-request__field">
              <label className="create-request__label" htmlFor="request-title">
                Название заявки <span aria-hidden="true">*</span>
              </label>
              <input
                id="request-title"
                type="text"
                className="create-request__input"
                placeholder="Например: Развернуть приложение на сервере"
                aria-invalid={!!errors.title}
                aria-describedby={
                  errors.title ? "request-title-error" : undefined
                }
                {...register("title")}
              />
              {errors.title && (
                <span
                  id="request-title-error"
                  className="create-request__error"
                >
                  {errors.title.message}
                </span>
              )}
            </div>

            <div className="create-request__field">
              <label
                className="create-request__label"
                htmlFor="request-industry"
              >
                Отрасль / направление <span aria-hidden="true">*</span>
              </label>
              <Controller
                control={control}
                name="industry"
                render={({ field }) => (
                  <Autocomplete
                    id="request-industry"
                    value={field.value}
                    options={industryOptions}
                    placeholder="Введите отрасль или направление..."
                    ariaLabel="Отрасль или направление"
                    onChange={field.onChange}
                    onSelect={field.onChange}
                  />
                )}
              />
              {errors.industry && (
                <span
                  id="request-industry-error"
                  className="create-request__error"
                >
                  {errors.industry.message}
                </span>
              )}
            </div>

            <div className="create-request__field">
              <label className="create-request__label" htmlFor="request-skill">
                Необходимые технологии и навыки
              </label>
              <Autocomplete
                id="request-skill"
                value={skillQuery}
                options={availableSkills.filter(
                  (skill) => !selectedSkills.includes(skill),
                )}
                placeholder="Введите название навыка..."
                onChange={setSkillQuery}
                onSelect={handleAddSkill}
              />

              {canCreateCustomSkill && (
                <button
                  type="button"
                  className="create-request__add-skill"
                  onClick={() => handleAddSkill(normalizedSkillQuery)}
                >
                  Добавить навык «{normalizedSkillQuery}»
                </button>
              )}

              {selectedSkills.length > 0 && (
                <div className="create-request__chips">
                  {selectedSkills.map((skill) => (
                    <span className="create-request__chip" key={skill}>
                      {skill}
                      <button
                        type="button"
                        className="create-request__chip-remove"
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

            <div className="create-request__field">
              <label
                className="create-request__label"
                htmlFor="request-description"
              >
                Подробное описание задачи <span aria-hidden="true">*</span>
              </label>
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <TextArea
                    id="request-description"
                    name={field.name}
                    className="create-request__textarea"
                    value={field.value}
                    onChange={field.onChange}
                    ariaLabel="Подробное описание задачи"
                    placeholder="Опишите текущий контекст, возникшие сложности и результат, который хотите получить."
                  />
                )}
              />
              {errors.description && (
                <span
                  id="request-description-error"
                  className="create-request__error"
                >
                  {errors.description.message}
                </span>
              )}
            </div>

            <div className="create-request__field">
              <label
                className="create-request__label"
                htmlFor="request-deadline"
              >
                Заявка актуальна до
              </label>

              <div className="create-request__deadline-row">
                <input
                  id="request-deadline"
                  type="date"
                  className="create-request__input"
                  min={getToday()}
                  disabled={hasNoDeadline}
                  {...register("deadline")}
                />

                <label className="create-request__checkbox">
                  <input
                    type="checkbox"
                    checked={hasNoDeadline}
                    onChange={(event) => {
                      const isChecked = event.target.checked;
                      setHasNoDeadline(isChecked);

                      if (isChecked) {
                        setValue("deadline", "");
                      }
                    }}
                  />
                  Дедлайн отсутствует
                </label>
              </div>
            </div>

            <div className="create-request__field">
              <span className="create-request__label">Границы оплаты</span>

              <div className="create-request__budget-row">
                <label className="create-request__budget-field">
                  <span className="create-request__budget-label">
                    Стоимость от
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    className="create-request__input"
                    placeholder="0"
                    disabled={budgetUnknown}
                    {...register("budgetFrom")}
                  />
                </label>

                <label className="create-request__budget-field">
                  <span className="create-request__budget-label">
                    Стоимость до
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    className="create-request__input"
                    placeholder="0"
                    disabled={budgetUnknown}
                    {...register("budgetTo")}
                  />
                </label>

                <label className="create-request__checkbox">
                  <input
                    type="checkbox"
                    {...register("budgetUnknown")}
                    onChange={(event) => {
                      const isChecked = event.target.checked;
                      setValue("budgetUnknown", isChecked, {
                        shouldValidate: true,
                      });

                      if (isChecked) {
                        setValue("budgetFrom", "");
                        setValue("budgetTo", "");
                      }
                    }}
                  />
                  Затрудняюсь указать
                </label>
              </div>

              {(errors.budgetFrom || errors.budgetTo) && (
                <span className="create-request__error">
                  {errors.budgetFrom?.message ?? errors.budgetTo?.message}
                </span>
              )}
            </div>

            <div className="create-request__actions">
              {isEditMode && (
                <ExtraButton
                  onClick={() =>
                    navigate(ROUTES.profile, {
                      state: { profileTab: "requests" },
                    })
                  }
                >
                  Отмена
                </ExtraButton>
              )}

              <MainActiveButton type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Сохранение..."
                  : isEditMode
                    ? "Редактировать"
                    : "Опубликовать заявку"}
              </MainActiveButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
