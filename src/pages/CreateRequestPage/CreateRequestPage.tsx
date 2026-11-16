import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  createRequestSchema,
  type CreateRequestForm,
} from "./createRequestSchema";
import { IndustrySelect } from "../../components/domain/IndustrySelect/IndustrySelect";
import { SkillSelect } from "../../components/domain/SkillSelect/SkillSelect";
import { CalendarInput } from "../../components/ui/CalendarInput/CalendarInput";
import { ExtraButton, MainActiveButton } from "../../components/ui/FormButtons";
import { FormField } from "../../components/ui/FormField/FormField";
import { TextArea } from "../../components/ui/TextArea/TextArea";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../../data/industriesWithSkills";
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
  const selectedIndustry = INDUSTRIES_WITH_SKILLS_DATA.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills =
    selectedIndustry?.skills.map((skill) => skill.name) ?? [];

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
            <FormField
              label="Название заявки"
              htmlFor="request-title"
              className="create-request__field"
              labelClassName="create-request__label"
              error={errors.title?.message}
              errorClassName="create-request__error"
              errorId="request-title-error"
              required
            >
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
            </FormField>

            <FormField
              label="Отрасль / направление"
              htmlFor="request-industry"
              className="create-request__field"
              labelClassName="create-request__label"
              error={errors.industry?.message}
              errorClassName="create-request__error"
              errorId="request-industry-error"
              required
            >
              <Controller
                control={control}
                name="industry"
                render={({ field }) => (
                  <IndustrySelect
                    id="request-industry"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </FormField>

            <FormField
              label="Необходимые технологии и навыки"
              htmlFor="request-skill"
              className="create-request__field"
              labelClassName="create-request__label"
            >
              <SkillSelect
                id="request-skill"
                query={skillQuery}
                options={availableSkills}
                selected={selectedSkills}
                onQueryChange={setSkillQuery}
                onSelectedChange={setSelectedSkills}
              />
            </FormField>

            <FormField
              label="Подробное описание задачи"
              htmlFor="request-description"
              className="create-request__field"
              labelClassName="create-request__label"
              error={errors.description?.message}
              errorClassName="create-request__error"
              errorId="request-description-error"
              required
            >
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <TextArea
                    id="request-description"
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    ariaLabel="Подробное описание задачи"
                    ariaInvalid={Boolean(errors.description)}
                    ariaDescribedBy={
                      errors.description
                        ? "request-description-error"
                        : undefined
                    }
                    placeholder="Опишите текущий контекст, возникшие сложности и результат, который хотите получить."
                  />
                )}
              />
            </FormField>

            <FormField
              label="Заявка актуальна до"
              htmlFor="request-deadline"
              className="create-request__field"
              labelClassName="create-request__label"
            >
              <div className="create-request__deadline-row">
                <Controller
                  control={control}
                  name="deadline"
                  render={({ field }) => (
                    <CalendarInput
                      id="request-deadline"
                      name={field.name}
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      min={getToday()}
                      disabled={hasNoDeadline}
                      className="create-request__input"
                      ariaLabel="Дедлайн выполнения заявки"
                      placeholder="дд.мм.гггг"
                    />
                  )}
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
            </FormField>

            <FormField
              label="Границы оплаты"
              className="create-request__field"
              labelClassName="create-request__label"
            >
              <div className="create-request__budget-row">
                <FormField
                  label="Стоимость от"
                  className="create-request__budget-field"
                  labelClassName="create-request__budget-label"
                >
                  <input
                    type="number"
                    min="0"
                    step="100"
                    className="create-request__input"
                    placeholder="0"
                    disabled={budgetUnknown}
                    {...register("budgetFrom")}
                  />
                </FormField>

                <FormField
                  label="Стоимость до"
                  className="create-request__budget-field"
                  labelClassName="create-request__budget-label"
                >
                  <input
                    type="number"
                    min="0"
                    step="100"
                    className="create-request__input"
                    placeholder="0"
                    disabled={budgetUnknown}
                    {...register("budgetTo")}
                  />
                </FormField>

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
            </FormField>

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
