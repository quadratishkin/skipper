import { useState, type SubmitEvent } from "react";
import { toast } from "sonner";

import type { ServiceFormErrors, ServiceFormProps } from "./types";
import {
  createMyService,
  getMyServiceSaveErrorMessage,
  updateMyService,
} from "../../../../api/services";
import { ContentBlock } from "../../../../components/ui/ContentBlock/ContentBlock";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../../components/ui/FormButtons";
import { FormField } from "../../../../components/ui/FormField/FormField";
import { NumberInput } from "../../../../components/ui/NumberInput/NumberInput";
import { TextArea } from "../../../../components/ui/TextArea/TextArea";
import {
  MARKDOWN_TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from "../../../../constants/values";
import "./ServiceForm.scss";

const CURRENCY = "RUB";
const DEFAULT_SESSIONS_COUNT = "1";
const DEFAULT_DURATION_MINUTES = "60";

const parseNonNegativeInteger = (value: string): number | null => {
  if (!value.trim()) return null;

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
};

const parsePrice = (value: string): number | null => {
  if (!value.trim()) return null;

  const parsed = Number(value.replace(",", "."));

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

export const ServiceForm = ({
  service,
  onCancel,
  onSaved,
}: ServiceFormProps) => {
  const [title, setTitle] = useState(service?.title ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [sessionsCount, setSessionsCount] = useState(
    service ? String(service.sessions_count) : DEFAULT_SESSIONS_COUNT,
  );
  const [durationMinutes, setDurationMinutes] = useState(
    service
      ? String(service.session_duration_minutes)
      : DEFAULT_DURATION_MINUTES,
  );
  const [priceAmount, setPriceAmount] = useState(
    service ? String(service.price_amount / 100) : "",
  );
  const [isActive, setIsActive] = useState(service?.is_active ?? true);
  const [errors, setErrors] = useState<ServiceFormErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const clearError = (field: keyof ServiceFormErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;

      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = (): ServiceFormErrors => {
    const nextErrors: ServiceFormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const parsedSessions = parseNonNegativeInteger(sessionsCount);
    const parsedDuration = parseNonNegativeInteger(durationMinutes);
    const parsedPrice = parsePrice(priceAmount);

    if (!trimmedTitle) {
      nextErrors.title = "Укажите название услуги";
    } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
      nextErrors.title = `Название должно быть не длиннее ${TITLE_MAX_LENGTH} символов`;
    }

    if (!trimmedDescription) {
      nextErrors.description = "Добавьте описание услуги";
    } else if (trimmedDescription.length > MARKDOWN_TEXT_MAX_LENGTH) {
      nextErrors.description = `Описание должно быть не длиннее ${MARKDOWN_TEXT_MAX_LENGTH} символов`;
    }

    if (parsedSessions === null) {
      nextErrors.sessionsCount = "Укажите целое число от 0";
    }

    if (parsedDuration === null) {
      nextErrors.durationMinutes = "Укажите целое число от 0";
    }

    if (parsedPrice === null) {
      nextErrors.priceAmount = "Укажите стоимость от 0";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate();
    setSaveError(null);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      sessions_count: parseNonNegativeInteger(sessionsCount) ?? 0,
      session_duration_minutes: parseNonNegativeInteger(durationMinutes) ?? 0,
      price_amount: Math.round((parsePrice(priceAmount) ?? 0) * 100),
      currency: CURRENCY,
      is_active: isActive,
    };

    setIsSaving(true);

    try {
      const saved = service
        ? await updateMyService(service.id, payload)
        : await createMyService(payload);

      toast.success(service ? "Услуга обновлена" : "Услуга добавлена");
      onSaved(saved);
    } catch (error) {
      setSaveError(getMyServiceSaveErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ContentBlock className="service-form" ariaLabel="Форма услуги">
      <div className="service-form__head">
        <h2 className="service-form__title">
          {service ? "Редактирование услуги" : "Новая услуга"}
        </h2>
      </div>

      <form className="service-form__form" onSubmit={handleSubmit} noValidate>
        <FormField
          label="Название"
          htmlFor="service-title"
          className="service-form__field"
          labelClassName="service-form__label"
          required
          error={errors.title}
          errorId="service-title-error"
        >
          <input
            id="service-title"
            type="text"
            className="service-form__input"
            value={title}
            maxLength={TITLE_MAX_LENGTH}
            onChange={(event) => {
              setTitle(event.target.value);
              clearError("title");
            }}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "service-title-error" : undefined}
          />
        </FormField>

        <FormField
          label="Описание"
          htmlFor="service-description"
          className="service-form__field"
          labelClassName="service-form__label"
          required
          error={errors.description}
          errorId="service-description-error"
        >
          <TextArea
            id="service-description"
            className="service-form__textarea"
            value={description}
            maxLength={MARKDOWN_TEXT_MAX_LENGTH}
            onChange={(value) => {
              setDescription(value);
              clearError("description");
            }}
            ariaLabel="Описание услуги"
            ariaInvalid={Boolean(errors.description)}
            ariaDescribedBy={
              errors.description ? "service-description-error" : undefined
            }
            placeholder="Опишите, что входит в услугу и кому она подойдёт"
          />
        </FormField>

        <div className="service-form__row">
          <FormField
            label="Количество встреч"
            htmlFor="service-sessions-count"
            className="service-form__field"
            labelClassName="service-form__label"
            error={errors.sessionsCount}
            errorId="service-sessions-count-error"
          >
            <NumberInput
              id="service-sessions-count"
              min={0}
              step={1}
              className="service-form__input"
              value={sessionsCount}
              onChange={(value) => {
                setSessionsCount(value);
                clearError("sessionsCount");
              }}
              ariaInvalid={Boolean(errors.sessionsCount)}
              ariaDescribedBy={
                errors.sessionsCount
                  ? "service-sessions-count-error"
                  : undefined
              }
            />
          </FormField>

          <FormField
            label="Длительность, мин"
            htmlFor="service-duration"
            className="service-form__field"
            labelClassName="service-form__label"
            error={errors.durationMinutes}
            errorId="service-duration-error"
          >
            <NumberInput
              id="service-duration"
              min={0}
              step={1}
              className="service-form__input"
              value={durationMinutes}
              onChange={(value) => {
                setDurationMinutes(value);
                clearError("durationMinutes");
              }}
              ariaInvalid={Boolean(errors.durationMinutes)}
              ariaDescribedBy={
                errors.durationMinutes ? "service-duration-error" : undefined
              }
            />
          </FormField>

          <FormField
            label="Стоимость, ₽"
            htmlFor="service-price"
            className="service-form__field"
            labelClassName="service-form__label"
            required
            error={errors.priceAmount}
            errorId="service-price-error"
          >
            <NumberInput
              id="service-price"
              min={0}
              step={0.01}
              className="service-form__input"
              value={priceAmount}
              onChange={(value) => {
                setPriceAmount(value);
                clearError("priceAmount");
              }}
              ariaInvalid={Boolean(errors.priceAmount)}
              ariaDescribedBy={
                errors.priceAmount ? "service-price-error" : undefined
              }
            />
          </FormField>
        </div>

        <label className="service-form__switch">
          <input
            type="checkbox"
            className="service-form__switch-input"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />

          <span className="service-form__switch-control" aria-hidden="true" />

          <span className="service-form__switch-text">
            <span className="service-form__switch-title">Услуга активна</span>
            <span className="service-form__switch-hint">
              Неактивная услуга не показывается в публичном профиле, но
              сохраняется в списке.
            </span>
          </span>
        </label>

        {saveError && (
          <span className="service-form__error" role="alert">
            {saveError}
          </span>
        )}

        <div className="service-form__actions">
          <ExtraButton onClick={onCancel} disabled={isSaving}>
            Отмена
          </ExtraButton>

          <MainActiveButton type="submit" disabled={isSaving}>
            {isSaving
              ? "Сохранение..."
              : service
                ? "Сохранить"
                : "Добавить услугу"}
          </MainActiveButton>
        </div>
      </form>
    </ContentBlock>
  );
};
