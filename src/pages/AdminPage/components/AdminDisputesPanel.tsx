import { useState } from "react";
import { RiArrowLeftSLine, RiInboxLine } from "react-icons/ri";
import { toast } from "sonner";

import { AdminDisputeCloseModal } from "./AdminDisputeCloseModal";
import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  claimAdminDispute,
  closeAdminDispute,
  getAdminDisputes,
  getDispute,
  type Dispute,
  type DisputeDecision,
} from "../../../api/disputes";
import { DisputeChatThread } from "../../../components/domain/DisputeChatThread/DisputeChatThread";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { DISPUTE_DECISION_LABELS } from "../../../constants/disputes";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { useAuth } from "../../../hooks/useAuth";
import { formatDateTime } from "../../../utils/formatters";
import "./AdminDisputesPanel.scss";

type ChatTab = "mentor" | "mentee";

const getTargetLabel = (dispute: Dispute): string =>
  dispute.target_type === "consultation"
    ? `Консультация №${dispute.target_id}`
    : `Отзыв №${dispute.target_id}`;

export const AdminDisputesPanel = () => {
  const { user } = useAuth();
  const [showClosed, setShowClosed] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedChat, setSelectedChat] = useState<ChatTab>("mentor");
  const [isClaiming, setIsClaiming] = useState(false);
  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const {
    data: openDisputes = [],
    isLoading: isOpenLoading,
    error: openError,
    reload: reloadOpen,
  } = useAsyncData(() => getAdminDisputes("open"), {
    errorMessage: "Не удалось загрузить споры",
  });

  const {
    data: closedDisputes = [],
    isLoading: isClosedLoading,
    error: closedError,
    reload: reloadClosed,
  } = useAsyncData(() => getAdminDisputes("closed"), {
    enabled: showClosed,
    requestKey: showClosed,
    errorMessage: "Не удалось загрузить закрытые споры",
  });

  const disputes = [...openDisputes, ...(showClosed ? closedDisputes : [])];
  const isListLoading = isOpenLoading || (showClosed && isClosedLoading);
  const listError = openError ?? (showClosed ? closedError : null);
  const reloadLists = async (options?: { silent?: boolean }) => {
    await reloadOpen(options);

    if (showClosed) {
      await reloadClosed(options);
    }
  };

  const {
    data: dispute,
    isLoading: isDetailsLoading,
    error: detailsError,
    reload: reloadDetails,
  } = useAsyncData(() => getDispute(selectedId ?? 0), {
    enabled: selectedId !== null,
    requestKey: selectedId,
    errorMessage: "Не удалось загрузить спор",
  });

  const isAssignedToMe =
    user !== null && dispute != null && dispute.admin_id === user.id;
  const isClosed = dispute?.status === "closed";
  const mentorChatId = dispute?.mentor_chat_id;
  const menteeChatId = dispute?.mentee_chat_id;
  const reviewChatId = dispute?.chat_id;
  const activeChatId =
    dispute?.target_type === "review"
      ? reviewChatId
      : selectedChat === "mentor"
        ? mentorChatId
        : menteeChatId;

  const loadDetails = isDetailsLoading;
  const detailsErrorMessage = detailsError;

  const handleClaim = async () => {
    if (!dispute || isClaiming) return;

    setIsClaiming(true);

    try {
      await claimAdminDispute(dispute.id);
      await reloadDetails({ silent: true });
      await reloadLists({ silent: true });
      toast.success("Спор взят в работу");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Не удалось взять спор в работу"));
    } finally {
      setIsClaiming(false);
    }
  };

  const handleCloseDispute = async (
    decision: DisputeDecision,
    comment: string,
  ) => {
    if (!dispute || isClosing) return;

    setIsClosing(true);

    try {
      await closeAdminDispute(dispute.id, decision, comment);
      setIsCloseOpen(false);
      await reloadDetails({ silent: true });
      await reloadLists({ silent: true });
      toast.success("Спор закрыт");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Не удалось закрыть спор"));
    } finally {
      setIsClosing(false);
    }
  };

  if (selectedId !== null) {
    if (loadDetails) {
      return (
        <DescriptionElem className="admin__state">
          Загрузка спора…
        </DescriptionElem>
      );
    }

    if (detailsErrorMessage || !dispute) {
      return (
        <div className="admin__state">
          <DescriptionElem>
            {detailsErrorMessage ?? "Спор не найден"}
          </DescriptionElem>
          <div className="admin__state-actions">
            <button
              type="button"
              className="admin__link-button"
              onClick={() => {
                setSelectedId(null);
              }}
            >
              К спорам
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <article className="admin-dispute">
          <div className="admin-dispute__topbar">
            <button
              type="button"
              className="admin-dispute__back"
              onClick={() => setSelectedId(null)}
            >
              <RiArrowLeftSLine size={20} aria-hidden="true" />К спорам
            </button>
            <span
              className={`admin-dispute__status admin-dispute__status--${dispute.status}`}
            >
              {dispute.status === "open" ? "Открыт" : "Закрыт"}
            </span>
          </div>

          <h2 className="admin-dispute__title">{getTargetLabel(dispute)}</h2>

          <dl className="admin-dispute__facts">
            <div>
              <dt>Причина</dt>
              <dd>{dispute.reason}</dd>
            </div>
            {dispute.comment && (
              <div>
                <dt>Комментарий</dt>
                <dd>{dispute.comment}</dd>
              </div>
            )}
            <div>
              <dt>Открыл</dt>
              <dd>ID {dispute.opened_by}</dd>
            </div>
            <div>
              <dt>Создан</dt>
              <dd>{formatDateTime(dispute.created_at)}</dd>
            </div>
            {dispute.admin_id && (
              <div>
                <dt>Администратор</dt>
                <dd>ID {dispute.admin_id}</dd>
              </div>
            )}
          </dl>

          {dispute.status === "open" && !dispute.admin_id && (
            <div className="admin-dispute__actions">
              <MainActiveButton
                onClick={() => void handleClaim()}
                disabled={isClaiming}
              >
                {isClaiming ? "Берём в работу..." : "Взять в работу"}
              </MainActiveButton>
            </div>
          )}

          {dispute.status === "open" && dispute.admin_id && !isAssignedToMe && (
            <p className="admin-dispute__notice">
              Спор назначен другому администратору.
            </p>
          )}

          {isAssignedToMe && (
            <>
              {isClosed && (
                <p className="admin-dispute__closed-notice">
                  Спор закрыт. Переписка доступна только для чтения.
                </p>
              )}

              {dispute.target_type === "consultation" &&
              mentorChatId &&
              menteeChatId ? (
                <div className="admin-dispute__messenger">
                  <div
                    className="admin-dispute__chat-list"
                    role="tablist"
                    aria-label="Переписки спора"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedChat === "mentor"}
                      className={`admin-dispute__chat-option${
                        selectedChat === "mentor"
                          ? " admin-dispute__chat-option--active"
                          : ""
                      }`}
                      onClick={() => setSelectedChat("mentor")}
                    >
                      <span className="admin-dispute__chat-option-title">
                        Ментор
                      </span>
                      <span className="admin-dispute__chat-option-subtitle">
                        Переписка с ментором
                      </span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedChat === "mentee"}
                      className={`admin-dispute__chat-option${
                        selectedChat === "mentee"
                          ? " admin-dispute__chat-option--active"
                          : ""
                      }`}
                      onClick={() => setSelectedChat("mentee")}
                    >
                      <span className="admin-dispute__chat-option-title">
                        Менти
                      </span>
                      <span className="admin-dispute__chat-option-subtitle">
                        Переписка с менти
                      </span>
                    </button>
                  </div>

                  <div className="admin-dispute__chat-pane">
                    <header className="admin-dispute__chat-pane-head">
                      <span className="admin-dispute__chat-pane-title">
                        {selectedChat === "mentor" ? "Ментор" : "Менти"}
                      </span>
                    </header>

                    {activeChatId && (
                      <DisputeChatThread
                        key={activeChatId}
                        chatId={activeChatId}
                        isClosed={Boolean(isClosed)}
                        placeholder={
                          selectedChat === "mentor"
                            ? "Написать ментору"
                            : "Написать менти"
                        }
                        ariaLabel={
                          selectedChat === "mentor"
                            ? "Сообщение ментору"
                            : "Сообщение менти"
                        }
                        modifier="admin"
                        emptyText="Сообщений пока нет."
                      />
                    )}
                  </div>
                </div>
              ) : dispute.target_type === "review" && reviewChatId ? (
                <div className="admin-dispute__messenger admin-dispute__messenger--single">
                  <div className="admin-dispute__chat-pane">
                    <header className="admin-dispute__chat-pane-head">
                      <span className="admin-dispute__chat-pane-title">
                        Переписка с ментором
                      </span>
                    </header>
                    <DisputeChatThread
                      key={reviewChatId}
                      chatId={reviewChatId}
                      isClosed={Boolean(isClosed)}
                      placeholder="Написать ментору"
                      ariaLabel="Сообщение ментору"
                      modifier="admin"
                      emptyText="Сообщений пока нет."
                    />
                  </div>
                </div>
              ) : (
                <DescriptionElem className="admin-dispute__state">
                  Переписки спора пока недоступны.
                </DescriptionElem>
              )}

              {isClosed && dispute.decision && (
                <div className="admin-dispute__decision-card">
                  <strong>{DISPUTE_DECISION_LABELS[dispute.decision]}</strong>
                  <p>{dispute.decision_comment}</p>
                  {dispute.closed_at && (
                    <span>Закрыт: {formatDateTime(dispute.closed_at)}</span>
                  )}
                </div>
              )}

              {!isClosed && (
                <div className="admin-dispute__actions">
                  <ExtraButton onClick={() => setIsCloseOpen(true)}>
                    Закрыть спор
                  </ExtraButton>
                </div>
              )}
            </>
          )}

          {dispute.status === "closed" &&
            dispute.decision &&
            !isAssignedToMe && (
              <div className="admin-dispute__decision-card">
                <strong>{DISPUTE_DECISION_LABELS[dispute.decision]}</strong>
                <p>{dispute.decision_comment}</p>
                {dispute.closed_at && (
                  <span>Закрыт: {formatDateTime(dispute.closed_at)}</span>
                )}
              </div>
            )}
        </article>

        {isCloseOpen && (
          <AdminDisputeCloseModal
            isSubmitting={isClosing}
            onClose={() => setIsCloseOpen(false)}
            onConfirm={(decision, comment) =>
              void handleCloseDispute(decision, comment)
            }
          />
        )}
      </>
    );
  }

  return (
    <div className="admin-disputes">
      <label className="admin-disputes__checkbox">
        <input
          type="checkbox"
          checked={showClosed}
          onChange={(event) => setShowClosed(event.target.checked)}
        />
        Показывать закрытые
      </label>

      {isListLoading ? (
        <DescriptionElem className="admin__state">
          Загрузка споров…
        </DescriptionElem>
      ) : listError ? (
        <div className="admin__state">
          <DescriptionElem>{listError}</DescriptionElem>
          <button
            type="button"
            className="admin__link-button"
            onClick={() => void reloadLists()}
          >
            Повторить
          </button>
        </div>
      ) : disputes.length === 0 ? (
        <div className="admin__empty">
          <RiInboxLine size={24} aria-hidden="true" />
          <h2>Открытых споров пока нет</h2>
          <DescriptionElem>
            {showClosed
              ? "Открытые и закрытые споры появятся здесь."
              : "Открытые споры появятся здесь."}
          </DescriptionElem>
        </div>
      ) : (
        <div className="admin-disputes__list">
          {disputes.map((item) => (
            <button
              key={item.id}
              type="button"
              className="admin-disputes__card"
              onClick={() => {
                setSelectedChat("mentor");
                setSelectedId(item.id);
              }}
            >
              <span className="admin-disputes__card-head">
                <span className="admin-disputes__card-title">
                  {getTargetLabel(item)}
                </span>
                <span
                  className={`admin-disputes__card-status admin-disputes__card-status--${item.status}`}
                >
                  {item.status === "open" ? "Открыт" : "Закрыт"}
                </span>
              </span>
              <span className="admin-disputes__card-meta">
                Спор №{item.id} · {formatDateTime(item.created_at)}
              </span>
              <span className="admin-disputes__card-reason">{item.reason}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
