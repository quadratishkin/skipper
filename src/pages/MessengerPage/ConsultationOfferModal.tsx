import { useEffect, useState, type SubmitEvent } from "react";
import { RiCloseLine, RiInformationLine } from "react-icons/ri";

import type { ConsultationOfferDraft, MessengerOfferType } from "./types";
import type { PublicProfileService } from "../../api/profile";
import { getMyServices } from "../../api/services";
import { NumberInput } from "../../components/ui/NumberInput/NumberInput";
import { TextArea } from "../../components/ui/TextArea/TextArea";
import {
  MARKDOWN_TEXT_MAX_LENGTH,
  OFFER_DURATION_MAX_MINUTES,
  SESSIONS_MAX_COUNT,
  TITLE_MAX_LENGTH,
} from "../../constants/values";
import { formatCurrency, formatSessionsCount } from "../../utils/formatters";
import "./ConsultationOfferModal.scss";

type ConsultationOfferModalProps = {
  chatName: string;
  onClose: () => void;
  onSubmit: (offer: ConsultationOfferDraft) => Promise<boolean>;
};

const TYPE_OPTIONS: Array<{ value: MessengerOfferType; label: string }> = [
  { value: "single", label: "Разовая" },
  { value: "series", label: "Серия" },
  { value: "goal", label: "До достижения цели" },
];

const TYPE_HINTS: Record<MessengerOfferType, string> = {
  single: "Одна встреча с фиксированной длительностью.",
  series:
    "Несколько встреч по фиксированной длительности. Укажите их количество.",
  goal: "Работа до достижения цели: длительность не фиксируется, встречи можно добавлять по ходу.",
};

const DEFAULT_SESSIONS_COUNT = "3";

const getDefaultStart = () => {
  const date = new Date(Date.now() + 60 * 60 * 1000);

  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};

const parsePrice = (value: string): number | null => {
  if (!value.trim()) return null;

  const parsed = Number(value.replace(",", "."));

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

const createInitialOffer = (): ConsultationOfferDraft => ({
  title: "",
  description: "",
  startsAt: getDefaultStart(),
  durationMinutes: "60",
  price: "",
  consultationType: "single",
  sessionsCount: DEFAULT_SESSIONS_COUNT,
});

type FieldLabelProps = {
  label: string;
  hint?: string;
};

const FieldLabel = ({ label, hint }: FieldLabelProps) => (
  <span className="offer-modal__label-row">
    <span className="offer-modal__label">{label}</span>
    {hint && (
      <span
        className="offer-modal__info"
        title={hint}
        role="img"
        aria-label={hint}
        onClick={(event) => event.preventDefault()}
      >
        <RiInformationLine size={16} aria-hidden="true" />
      </span>
    )}
  </span>
);

export const ConsultationOfferModal = ({
  chatName,
  onClose,
  onSubmit,
}: ConsultationOfferModalProps) => {
  const [offer, setOffer] =
    useState<ConsultationOfferDraft>(createInitialOffer);
  const [services, setServices] = useState<PublicProfileService[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    null,
  );
  const [isServicesLoading, setIsServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);
  const [isServicePickerOpen, setIsServicePickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [minStart] = useState(() => {
    const date = new Date();

    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
  });

  useEffect(() => {
    let isCancelled = false;

    const loadServices = async () => {
      setIsServicesLoading(true);
      setServicesError(null);

      try {
        const items = await getMyServices();

        if (!isCancelled) {
          setServices(items.filter((service) => service.is_active));
        }
      } catch {
        if (!isCancelled) {
          setServicesError("Не удалось загрузить услуги");
        }
      } finally {
        if (!isCancelled) setIsServicesLoading(false);
      }
    };

    void loadServices();

    return () => {
      isCancelled = true;
    };
  }, []);

  const isGoal = offer.consultationType === "goal";
  const isSeries = offer.consultationType === "series";
  const hasPrice = offer.price.trim().length > 0;
  const hasStart = offer.startsAt.length > 0;
  const hasDuration = offer.durationMinutes.trim().length > 0;
  const parsedPrice = parsePrice(offer.price);
  const parsedDuration = Number(offer.durationMinutes);
  const parsedSessionsCount = Number(offer.sessionsCount);
  const hasValidStart =
    !hasStart || !Number.isNaN(new Date(offer.startsAt).getTime());

  const isValid =
    offer.title.trim().length > 0 &&
    offer.title.trim().length <= TITLE_MAX_LENGTH &&
    offer.description.trim().length > 0 &&
    offer.description.trim().length <= MARKDOWN_TEXT_MAX_LENGTH &&
    hasValidStart &&
    (!hasDuration ||
      (Number.isInteger(parsedDuration) &&
        parsedDuration >= 1 &&
        parsedDuration <= OFFER_DURATION_MAX_MINUTES)) &&
    (!isSeries ||
      (Number.isInteger(parsedSessionsCount) &&
        parsedSessionsCount >= 2 &&
        parsedSessionsCount <= SESSIONS_MAX_COUNT)) &&
    (!hasPrice || parsedPrice !== null);

  const updateOffer = (patch: Partial<ConsultationOfferDraft>) => {
    setOffer((prev) => ({ ...prev, ...patch }));
  };

  const handleTypeChange = (consultationType: MessengerOfferType) => {
    setOffer((prev) => {
      if (consultationType !== "series") {
        return { ...prev, consultationType };
      }

      const currentCount = Number(prev.sessionsCount);

      return {
        ...prev,
        consultationType,
        sessionsCount:
          Number.isInteger(currentCount) && currentCount >= 2
            ? prev.sessionsCount
            : "2",
      };
    });
  };

  const handleServiceSelect = (service: PublicProfileService) => {
    const isMultiSession = service.sessions_count > 1;

    setSelectedServiceId(service.id);
    setIsServicePickerOpen(false);
    updateOffer({
      title: service.title,
      description: service.description,
      durationMinutes: service.session_duration_minutes
        ? String(service.session_duration_minutes)
        : "",
      price:
        service.price_amount != null ? String(service.price_amount / 100) : "",
      consultationType: isMultiSession ? "series" : "single",
      sessionsCount: String(Math.max(1, service.sessions_count)),
    });
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const isSuccess = await onSubmit(offer);

      if (isSuccess) onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="offer-modal">
      <button
        type="button"
        className="offer-modal__overlay"
        onClick={onClose}
        aria-label="Закрыть форму предложения"
        disabled={isSubmitting}
      />

      <div
        className="offer-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-modal-title"
      >
        <div className="offer-modal__head">
          <h2 className="offer-modal__title" id="offer-modal-title">
            Предложить консультацию
          </h2>

          <button
            type="button"
            className="offer-modal__close"
            onClick={onClose}
            aria-label="Закрыть"
            disabled={isSubmitting}
          >
            <RiCloseLine size={22} aria-hidden="true" />
          </button>
        </div>

        <form className="offer-modal__form" onSubmit={handleSubmit} noValidate>
          <div className="offer-modal__service">
            <div className="offer-modal__service-head">
              <span className="offer-modal__label">Чат с {chatName}</span>
              <button
                type="button"
                className="offer-modal__service-toggle"
                onClick={() => setIsServicePickerOpen((prev) => !prev)}
                aria-expanded={isServicePickerOpen}
                disabled={
                  isServicesLoading ||
                  (!servicesError && services.length === 0) ||
                  isSubmitting
                }
              >
                Мои услуги
              </button>
            </div>

            {isServicePickerOpen && (
              <div className="offer-modal__service-list" role="listbox">
                {servicesError ? (
                  <p className="offer-modal__service-empty">{servicesError}</p>
                ) : services.length > 0 ? (
                  services.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      className={`offer-modal__service-option${
                        service.id === selectedServiceId
                          ? " offer-modal__service-option--selected"
                          : ""
                      }`}
                      role="option"
                      aria-selected={service.id === selectedServiceId}
                      onClick={() => handleServiceSelect(service)}
                      disabled={isSubmitting}
                    >
                      <span className="offer-modal__service-option-title">
                        {service.title}
                      </span>
                      <span className="offer-modal__service-option-meta">
                        {formatCurrency(
                          service.price_amount / 100,
                          service.currency,
                        )}
                        {service.session_duration_minutes
                          ? ` · ${service.session_duration_minutes} мин`
                          : ""}
                        {service.sessions_count > 0
                          ? ` · ${formatSessionsCount(service.sessions_count)}`
                          : ""}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="offer-modal__service-empty">
                    У вас пока нет доступных услуг.
                  </p>
                )}
              </div>
            )}
          </div>

          <div
            className="offer-modal__mode"
            role="group"
            aria-label="Формат предложения"
          >
            <FieldLabel
              label="Формат"
              hint={TYPE_HINTS[offer.consultationType]}
            />
            <div className="offer-modal__mode-options">
              {TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`offer-modal__mode-button${
                    offer.consultationType === option.value
                      ? " offer-modal__mode-button--active"
                      : ""
                  }`}
                  aria-pressed={offer.consultationType === option.value}
                  onClick={() => handleTypeChange(option.value)}
                  disabled={isSubmitting}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <label className="offer-modal__field">
            <span className="offer-modal__label">Тема консультации</span>
            <input
              className="offer-modal__input"
              value={offer.title}
              maxLength={TITLE_MAX_LENGTH}
              onChange={(event) => updateOffer({ title: event.target.value })}
              placeholder="Например: Подготовка к собеседованию"
              disabled={isSubmitting}
            />
          </label>

          <label className="offer-modal__field">
            <span className="offer-modal__label">Описание</span>
            <TextArea
              id="offer-description"
              className="offer-modal__textarea"
              value={offer.description}
              maxLength={MARKDOWN_TEXT_MAX_LENGTH}
              onChange={(value) => updateOffer({ description: value })}
              placeholder="Что обсудим на консультации"
              ariaLabel="Описание"
            />
          </label>

          <div className="offer-modal__row">
            <label className="offer-modal__field">
              <FieldLabel
                label="Начало"
                hint="Необязательно. Если указать, дата должна быть в будущем."
              />
              <input
                type="datetime-local"
                className="offer-modal__input"
                min={minStart}
                value={offer.startsAt}
                onChange={(event) =>
                  updateOffer({ startsAt: event.target.value })
                }
                disabled={isSubmitting}
              />
            </label>

            {!isGoal && (
              <label className="offer-modal__field">
                <FieldLabel label="Длительность, мин" hint="Необязательно." />
                <NumberInput
                  min={1}
                  max={OFFER_DURATION_MAX_MINUTES}
                  step={15}
                  className="offer-modal__input"
                  value={offer.durationMinutes}
                  onChange={(value) => updateOffer({ durationMinutes: value })}
                  disabled={isSubmitting}
                />
              </label>
            )}
          </div>

          <div className="offer-modal__row">
            <label className="offer-modal__field">
              <FieldLabel
                label={isSeries ? "Стоимость серии, ₽" : "Стоимость, ₽"}
                hint={
                  isSeries
                    ? "Общая стоимость всех встреч в серии. Необязательно."
                    : "Необязательно. Можно оставить пустым."
                }
              />
              <NumberInput
                min={0}
                step={100}
                className="offer-modal__input"
                value={offer.price}
                onChange={(value) => updateOffer({ price: value })}
                placeholder="Например: 1500"
                ariaLabel="Стоимость консультации в рублях"
                disabled={isSubmitting}
              />
            </label>

            {isSeries && (
              <label className="offer-modal__field">
                <FieldLabel
                  label="Количество встреч"
                  hint="От 2 до 100 встреч."
                />
                <NumberInput
                  min={2}
                  max={SESSIONS_MAX_COUNT}
                  step={1}
                  className="offer-modal__input"
                  value={offer.sessionsCount}
                  onChange={(value) => updateOffer({ sessionsCount: value })}
                  placeholder="Например: 5"
                  disabled={isSubmitting}
                />
              </label>
            )}
          </div>

          <div className="offer-modal__actions">
            <button
              type="button"
              className="offer-modal__button offer-modal__button--secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="offer-modal__button offer-modal__button--primary"
              disabled={!isValid || isSubmitting}
            >
              {isSubmitting ? "Отправка..." : "Предложить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
