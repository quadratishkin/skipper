import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  createRequestSchema,
  type CreateRequestForm,
} from "./createRequestSchema";
import { trackGoal } from "../../analytics/metrika";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  createHelpRequest,
  getHelpRequest,
  updateHelpRequest,
} from "../../api/helpRequests";
import { IndustrySelect } from "../../components/domain/IndustrySelect/IndustrySelect";
import { CalendarInput } from "../../components/ui/CalendarInput/CalendarInput";
import { ExtraButton, MainActiveButton } from "../../components/ui/FormButtons";
import { FormField } from "../../components/ui/FormField/FormField";
import { TextArea } from "../../components/ui/TextArea/TextArea";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../../data/industriesWithSkills";
import { useAuth } from "../../hooks/useAuth";
import { UserRole } from "../../types/user";
import "./CreateRequestPage.scss";

const getToday = () => new Date().toISOString().slice(0, 10);

export const CreateRequestPage = () => {
  const navigate = useNavigate();
  const { requestId } = useParams<{ requestId?: string }>();
  const { user } = useAuth();
  const numericRequestId = Number(requestId);
  const isEditMode = Boolean(requestId);
  const isValidRequestId =
    Number.isInteger(numericRequestId) && numericRequestId > 0;
  const [isLoading, setIsLoading] = useState(isEditMode && isValidRequestId);
  const [loadError, setLoadError] = useState<string | null>(
    isEditMode && !isValidRequestId ? "Некорректный ID заявки" : null,
  );
  const [hasNoDeadline, setHasNoDeadline] = useState(false);

  const {
    control,
    register,
    setValue,
    setError,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateRequestForm>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      title: "",
      industry: "",
      description: "",
      deadline: "",
      budget: "",
      budgetUnknown: false,
    },
  });

  const budgetUnknown = useWatch({ control, name: "budgetUnknown" });

  useEffect(() => {
    if (!isEditMode) return;

    if (!isValidRequestId) return;

    let isCancelled = false;

    const loadRequest = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const request = await getHelpRequest(numericRequestId);

        if (isCancelled) return;

        if (request.author.id !== user?.id) {
          setLoadError("Редактировать заявку может только её автор");
          return;
        }

        reset({
          title: request.title,
          industry: request.industry?.name ?? "",
          description: request.description,
          deadline: request.deadline ?? "",
          budget: request.budget !== null ? String(request.budget) : "",
          budgetUnknown: request.budget === null,
        });
        setHasNoDeadline(request.deadline === null);
      } catch (error) {
        if (!isCancelled) {
          setLoadError(
            getApiErrorMessage(error, "Не удалось загрузить заявку"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadRequest();

    return () => {
      isCancelled = true;
    };
  }, [isEditMode, isValidRequestId, numericRequestId, reset, user?.id]);

  const onSubmit = async (values: CreateRequestForm) => {
    if (user?.role === UserRole.ADMIN) {
      toast.error("Создавать заявки может только менти или ментор.");
      return;
    }

    const selectedIndustry = INDUSTRIES_WITH_SKILLS_DATA.find(
      (item) =>
        item.industry.toLowerCase() === values.industry.trim().toLowerCase(),
    );

    if (!selectedIndustry) {
      setError("industry", {
        type: "manual",
        message: "Выберите отрасль из списка",
      });
      return;
    }

    const budget =
      values.budgetUnknown || !values.budget?.trim()
        ? null
        : Number(values.budget);

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      budget,
      industry_id: selectedIndustry.id,
      deadline: hasNoDeadline || !values.deadline ? null : values.deadline,
    };

    try {
      if (isEditMode) {
        await updateHelpRequest(numericRequestId, payload);
        toast.success("Заявка обновлена");
      } else {
        const createdRequest = await createHelpRequest(payload);

        trackGoal("request_created", { request_id: createdRequest.id });
        toast.success("Заявка создана");
      }

      navigate(ROUTES.requests);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          isEditMode
            ? "Не удалось сохранить заявку"
            : "Не удалось создать заявку",
        ),
      );
    }
  };

  if (isLoading) {
    return (
      <section className="create-request">
        <div className="container">
          <div className="create-request__wrapper">
            <TitleElem level={1} className="create-request__title">
              Загрузка заявки…
            </TitleElem>
          </div>
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="create-request">
        <div className="container">
          <div className="create-request__wrapper">
            <TitleElem level={1} className="create-request__title">
              {loadError}
            </TitleElem>
            <MainActiveButton onClick={() => navigate(ROUTES.requests)}>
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
              label="Бюджет, ₽"
              htmlFor="request-budget"
              className="create-request__field"
              labelClassName="create-request__label"
              error={errors.budget?.message}
              errorClassName="create-request__error"
              errorId="request-budget-error"
            >
              <div className="create-request__budget-row">
                <input
                  id="request-budget"
                  type="number"
                  min="0"
                  step="1"
                  className="create-request__input"
                  placeholder="Например: 5000"
                  disabled={budgetUnknown}
                  aria-invalid={!!errors.budget}
                  aria-describedby={
                    errors.budget ? "request-budget-error" : undefined
                  }
                  {...register("budget")}
                />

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
                        setValue("budget", "");
                      }
                    }}
                  />
                  Затрудняюсь указать
                </label>
              </div>
            </FormField>

            <div className="create-request__actions">
              {isEditMode && (
                <ExtraButton onClick={() => navigate(ROUTES.requests)}>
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
