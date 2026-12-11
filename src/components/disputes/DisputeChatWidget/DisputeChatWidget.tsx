import { useCallback, useEffect, useState } from "react";
import { RiArrowLeftSLine, RiCloseLine, RiScales3Line } from "react-icons/ri";
import { useNavigate } from "react-router";

import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  getConsultations,
  type Consultation,
} from "../../../api/consultations";
import { getMyDisputes, type Dispute } from "../../../api/disputes";
import { ROUTES } from "../../../constants/routes";
import { useAuth } from "../../../hooks/useAuth";
import { UserRole } from "../../../types/user";
import { DisputeChatThread } from "../../domain/DisputeChatThread/DisputeChatThread";
import "./DisputeChatWidget.scss";

const getDisputeTitle = (
  dispute: Dispute,
  consultations: Record<number, Consultation>,
): string => {
  if (dispute.target_type === "review") return "Спор по отзыву";

  return (
    consultations[dispute.target_id]?.offer.title ??
    `Консультация ${dispute.target_id}`
  );
};

export const DisputeChatWidget = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAllowed =
    user?.role === UserRole.MENTOR || user?.role === UserRole.MENTEE;
  const [isOpen, setIsOpen] = useState(false);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [consultations, setConsultations] = useState<
    Record<number, Consultation>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDisputeId, setSelectedDisputeId] = useState<number | null>(
    null,
  );

  const selectedDispute =
    disputes.find((dispute) => dispute.id === selectedDisputeId) ?? null;
  const chatId = selectedDispute
    ? selectedDispute.target_type === "consultation"
      ? user?.id === selectedDispute.mentor_id
        ? selectedDispute.mentor_chat_id
        : selectedDispute.mentee_chat_id
      : selectedDispute.chat_id
    : undefined;
  const isClosed = selectedDispute?.status === "closed";
  const openDisputesCount = disputes.filter(
    (dispute) => dispute.status === "open",
  ).length;

  const fetchDisputes = useCallback(async () => {
    const [items, loadedConsultations] = await Promise.all([
      getMyDisputes(),
      getConsultations().catch(() => []),
    ]);
    const consultationsById = loadedConsultations.reduce<
      Record<number, Consultation>
    >((acc, consultation) => {
      acc[consultation.id] = consultation;
      return acc;
    }, {});

    return { items, consultationsById };
  }, []);

  const loadDisputes = useCallback(async () => {
    try {
      const { items, consultationsById } = await fetchDisputes();

      setDisputes(items);
      setConsultations(consultationsById);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Не удалось загрузить споры"));
    } finally {
      setIsLoading(false);
    }
  }, [fetchDisputes]);

  useEffect(() => {
    if (!isAllowed) return;

    let isCancelled = false;

    const load = async () => {
      try {
        const { items, consultationsById } = await fetchDisputes();

        if (!isCancelled) {
          setDisputes(items);
          setConsultations(consultationsById);
          setError(null);
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить споры"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      isCancelled = true;
    };
  }, [fetchDisputes, isAllowed]);

  if (!isAllowed) return null;

  const handleToggle = () => {
    const next = !isOpen;

    setIsOpen(next);

    if (next) {
      void loadDisputes();
    }
  };

  const handleSelectDispute = (dispute: Dispute) => {
    setSelectedDisputeId(dispute.id);
  };

  const handleBack = () => {
    setSelectedDisputeId(null);
  };

  return (
    <div className="dispute-widget">
      {isOpen && (
        <section className="dispute-widget__panel" aria-label="Споры">
          <header className="dispute-widget__head">
            {selectedDispute ? (
              <div className="dispute-widget__head-info">
                <button
                  type="button"
                  className="dispute-widget__back"
                  onClick={handleBack}
                  aria-label="К списку споров"
                >
                  <RiArrowLeftSLine size={20} aria-hidden="true" />
                </button>

                <div className="dispute-widget__head-text">
                  <span className="dispute-widget__dispute-title">
                    {getDisputeTitle(selectedDispute, consultations)}
                  </span>

                  {selectedDispute.target_type === "consultation" && (
                    <button
                      type="button"
                      className="dispute-widget__consultation-link"
                      onClick={() => {
                        navigate(
                          `${ROUTES.consultationOffers}?consultation=${selectedDispute.target_id}`,
                        );
                        setIsOpen(false);
                      }}
                    >
                      Перейти к консультации
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <h2 className="dispute-widget__title">Оспариваемые ситуации</h2>
            )}

            <button
              type="button"
              className="dispute-widget__icon-button"
              onClick={() => setIsOpen(false)}
              aria-label="Закрыть споры"
            >
              <RiCloseLine size={20} aria-hidden="true" />
            </button>
          </header>

          {selectedDispute ? (
            chatId ? (
              <DisputeChatThread
                key={chatId}
                chatId={chatId}
                isClosed={Boolean(isClosed)}
                placeholder="Напишите администратору"
                ariaLabel="Сообщение администратору"
                modifier="widget"
                emptyText="Сообщений пока нет. Напишите администратору."
              />
            ) : (
              <p className="dispute-widget__empty-chat">
                Чат с администратором пока недоступен.
              </p>
            )
          ) : isLoading ? (
            <p className="dispute-widget__empty-chat">Загрузка споров…</p>
          ) : error ? (
            <p className="dispute-widget__empty-chat">{error}</p>
          ) : disputes.length === 0 ? (
            <p className="dispute-widget__empty-chat">У вас нет споров</p>
          ) : (
            <div className="dispute-widget__list">
              {disputes.map((dispute) => (
                <button
                  type="button"
                  className="dispute-widget__item"
                  key={dispute.id}
                  onClick={() => handleSelectDispute(dispute)}
                >
                  <span className="dispute-widget__item-title">
                    {getDisputeTitle(dispute, consultations)}
                  </span>
                  <span
                    className={`dispute-widget__status dispute-widget__status--${dispute.status}`}
                  >
                    {dispute.status === "open" ? "Открыт" : "Закрыт"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        className="dispute-widget__toggle"
        onClick={handleToggle}
        aria-label="Открыть споры"
        aria-expanded={isOpen}
      >
        <RiScales3Line size={24} aria-hidden="true" />
        {openDisputesCount > 0 && (
          <span className="dispute-widget__badge">{openDisputesCount}</span>
        )}
      </button>
    </div>
  );
};
