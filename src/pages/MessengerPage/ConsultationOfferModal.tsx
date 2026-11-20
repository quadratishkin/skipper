import { useEffect, useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import type { ConsultationOfferDraft } from "./types";
import type { PublicProfileService } from "../../api/profile";
import { getMyServices } from "../../api/services";
import { NumberInput } from "../../components/ui/NumberInput/NumberInput";
import { TextArea } from "../../components/ui/TextArea/TextArea";
import "./ConsultationOfferModal.scss";

type ConsultationOfferModalProps = {
  chatName: string;
  onClose: () => void;
  onSubmit: (offer: ConsultationOfferDraft) => Promise<boolean>;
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
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    offer.startsAt.length > 0 &&
    Number(offer.durationMinutes) > 0;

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
                        {service.session_duration_minutes
                          ? `${service.session_duration_minutes} мин`
                          : "Услуга"}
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

          <label className="offer-modal__field">
            <span className="offer-modal__label">Тема консультации</span>
            <input
              className="offer-modal__input"
              value={offer.title}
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
              onChange={(value) => updateOffer({ description: value })}
              placeholder="Что обсудим на консультации"
              ariaLabel="Описание"
            />
          </label>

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
                disabled={isSubmitting}
              />
            </label>

            <label className="offer-modal__field">
              <span className="offer-modal__label">Длительность, мин</span>
              <NumberInput
                min={15}
                step={15}
                className="offer-modal__input"
                value={offer.durationMinutes}
                onChange={(value) => updateOffer({ durationMinutes: value })}
              />
            </label>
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
