import { useEffect, useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import type { ConsultationOfferDraft } from "./types";
import type { PublicProfileService } from "../../api/profile";
import { getMyServices } from "../../api/services";
import { NumberInput } from "../../components/ui/NumberInput/NumberInput";
import { TextArea } from "../../components/ui/TextArea/TextArea";
import { formatCurrency, formatSessionsCount } from "../../utils/formatters";
import "./ConsultationOfferModal.scss";

type ConsultationOfferModalProps = {
  chatName: string;
  onClose: () => void;
  onSubmit: (offer: ConsultationOfferDraft) => void;
};

const getDefaultStart = () => {
  const date = new Date(Date.now() + 60 * 60 * 1000);

  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};

const EMPTY_OFFER: ConsultationOfferDraft = {
  title: "",
  description: "",
  startsAt: getDefaultStart(),
  durationMinutes: "60",
  price: "",
  isMultiSession: false,
  sessionsCount: "",
};

export const ConsultationOfferModal = ({
  chatName,
  onClose,
  onSubmit,
}: ConsultationOfferModalProps) => {
  const [offer, setOffer] = useState<ConsultationOfferDraft>(EMPTY_OFFER);
  const [services, setServices] = useState<PublicProfileService[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    null,
  );
  const [isServicesLoading, setIsServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);
  const [isServicePickerOpen, setIsServicePickerOpen] = useState(false);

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

  const isValid =
    offer.title.trim().length > 0 &&
    offer.description.trim().length > 0 &&
    (offer.isMultiSession || offer.startsAt.length > 0) &&
    (offer.isMultiSession || Number(offer.durationMinutes) > 0) &&
    offer.price.trim().length > 0 &&
    Number(offer.price) > 0;

  const updateOffer = (patch: Partial<ConsultationOfferDraft>) => {
    setOffer((prev) => ({ ...prev, ...patch }));
  };

  const handleServiceSelect = (service: PublicProfileService) => {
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
      isMultiSession: service.sessions_count > 1,
      sessionsCount:
        service.sessions_count > 0 ? String(service.sessions_count) : "",
    });
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid) return;

    onSubmit(offer);
  };

  return (
    <div className="offer-modal">
      <button
        type="button"
        className="offer-modal__overlay"
        onClick={onClose}
        aria-label="Закрыть форму предложения"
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
          >
            <RiCloseLine size={22} aria-hidden="true" />
          </button>
        </div>

        <form className="offer-modal__form" onSubmit={handleSubmit}>
          <div className="offer-modal__service">
            <div className="offer-modal__service-head">
              <span className="offer-modal__label">Чат с {chatName}</span>
              <button
                type="button"
                className="offer-modal__service-toggle"
                onClick={() => setIsServicePickerOpen((prev) => !prev)}
                aria-expanded={isServicePickerOpen}
                disabled={
                  isServicesLoading || (!servicesError && services.length === 0)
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
            <span className="offer-modal__label">Формат</span>
            <div className="offer-modal__mode-options">
              <button
                type="button"
                className={`offer-modal__mode-button${
                  !offer.isMultiSession
                    ? " offer-modal__mode-button--active"
                    : ""
                }`}
                aria-pressed={!offer.isMultiSession}
                onClick={() => updateOffer({ isMultiSession: false })}
              >
                Разовая встреча
              </button>
              <button
                type="button"
                className={`offer-modal__mode-button${
                  offer.isMultiSession
                    ? " offer-modal__mode-button--active"
                    : ""
                }`}
                aria-pressed={offer.isMultiSession}
                onClick={() => updateOffer({ isMultiSession: true })}
              >
                Многоразовая
              </button>
            </div>
          </div>

          <label className="offer-modal__field">
            <span className="offer-modal__label">Тема консультации</span>
            <input
              className="offer-modal__input"
              value={offer.title}
              onChange={(event) => updateOffer({ title: event.target.value })}
              placeholder="Например: Подготовка к собеседованию"
            />
          </label>

          <label className="offer-modal__field">
            <span className="offer-modal__label">Описание</span>
            <TextArea
              id="offer-description"
              className="offer-modal__textarea"
              value={offer.description}
              onChange={(value) => updateOffer({ description: value })}
              placeholder="Что обсудим на консультации"
              ariaLabel="Описание"
            />
          </label>

          {offer.isMultiSession ? (
            <div className="offer-modal__row">
              <label className="offer-modal__field">
                <span className="offer-modal__label">Стоимость, ₽</span>
                <NumberInput
                  min={0}
                  step={100}
                  className="offer-modal__input"
                  value={offer.price}
                  onChange={(value) => updateOffer({ price: value })}
                  placeholder="Например: 1500"
                />
              </label>

              <label className="offer-modal__field">
                <span className="offer-modal__label">Количество встреч</span>
                <NumberInput
                  min={1}
                  step={1}
                  className="offer-modal__input"
                  value={offer.sessionsCount}
                  onChange={(value) => updateOffer({ sessionsCount: value })}
                  placeholder="Например: 10"
                />
                <span className="offer-modal__hint">Необязательно</span>
              </label>
            </div>
          ) : (
            <>
              <div className="offer-modal__row">
                <label className="offer-modal__field">
                  <span className="offer-modal__label">Начало</span>
                  <input
                    type="datetime-local"
                    className="offer-modal__input"
                    value={offer.startsAt}
                    onChange={(event) =>
                      updateOffer({ startsAt: event.target.value })
                    }
                  />
                </label>

                <label className="offer-modal__field">
                  <span className="offer-modal__label">Длительность, мин</span>
                  <NumberInput
                    min={15}
                    step={15}
                    className="offer-modal__input"
                    value={offer.durationMinutes}
                    onChange={(value) =>
                      updateOffer({ durationMinutes: value })
                    }
                  />
                </label>
              </div>

              <label className="offer-modal__field">
                <span className="offer-modal__label">Стоимость, ₽</span>
                <NumberInput
                  min={0}
                  step={100}
                  className="offer-modal__input"
                  value={offer.price}
                  onChange={(value) => updateOffer({ price: value })}
                  placeholder="Например: 1500"
                />
              </label>
            </>
          )}

          <div className="offer-modal__actions">
            <button
              type="button"
              className="offer-modal__button offer-modal__button--secondary"
              onClick={onClose}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="offer-modal__button offer-modal__button--primary"
              disabled={!isValid}
            >
              Предложить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
