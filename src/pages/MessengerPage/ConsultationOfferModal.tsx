import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import type { ConsultationOfferDraft } from "./types";

type ConsultationOfferModalProps = {
  chatId: string;
  onClose: () => void;
  onDemoSubmit: () => void;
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
  chatId,
  onClose,
  onDemoSubmit,
}: ConsultationOfferModalProps) => {
  const [offer, setOffer] = useState<ConsultationOfferDraft>(EMPTY_OFFER);
  const isValid =
    offer.title.trim().length > 0 &&
    offer.description.trim().length > 0 &&
    offer.startsAt.length > 0 &&
    Number(offer.durationMinutes) > 0;

  const updateOffer = (patch: Partial<ConsultationOfferDraft>) => {
    setOffer((prev) => ({ ...prev, ...patch }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid) return;

    onDemoSubmit();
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
          <div>
            <h2 className="offer-modal__title" id="offer-modal-title">
              Предложить консультацию
            </h2>
            <p className="offer-modal__subtitle">Чат: {chatId}</p>
          </div>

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
            <textarea
              className="offer-modal__textarea"
              value={offer.description}
              onChange={(event) =>
                updateOffer({ description: event.target.value })
              }
              placeholder="Что обсудим на консультации"
              rows={4}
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
              />
            </label>

            <label className="offer-modal__field">
              <span className="offer-modal__label">Длительность, мин</span>
              <input
                type="number"
                min="15"
                step="15"
                className="offer-modal__input"
                value={offer.durationMinutes}
                onChange={(event) =>
                  updateOffer({ durationMinutes: event.target.value })
                }
              />
            </label>
          </div>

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
