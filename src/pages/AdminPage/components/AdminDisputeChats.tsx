import { useCallback, useEffect, useState } from "react";

import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  claimAdminDispute,
  getAdminDisputeByConsultation,
  getDispute,
  type Dispute,
} from "../../../api/disputes";
import type { ReportStatus } from "../../../api/reports";
import { DisputeChatThread } from "../../../components/domain/DisputeChatThread/DisputeChatThread";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { useAuth } from "../../../hooks/useAuth";
import "./AdminDisputeChats.scss";

type ChatTab = "mentor" | "mentee";

type AdminDisputeChatsProps = {
  consultationId: number;
  reportStatus: ReportStatus;
};

export const AdminDisputeChats = ({
  consultationId,
  reportStatus,
}: AdminDisputeChatsProps) => {
  const { user } = useAuth();
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedChat, setSelectedChat] = useState<ChatTab>("mentor");

  const loadDispute = useCallback(async () => {
    const found = await getAdminDisputeByConsultation(consultationId);

    if (!found) return null;
    if (found.admin_id === user?.id) return getDispute(found.id);
    if (!found.admin_id && reportStatus === "in_review") {
      return claimAdminDispute(found.id);
    }

    return found;
  }, [consultationId, reportStatus, user?.id]);

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      try {
        const loadedDispute = await loadDispute();

        if (!isCancelled) {
          setDispute(loadedDispute);
          setError(null);
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить спор"),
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
  }, [loadDispute]);

  const isAssignedToMe =
    user !== null && dispute !== null && dispute.admin_id === user.id;
  const isClosed = dispute?.status === "closed";
  const mentorChatId = dispute?.mentor_chat_id;
  const menteeChatId = dispute?.mentee_chat_id;
  const selectedChatId =
    selectedChat === "mentor" ? mentorChatId : menteeChatId;
  const selectedChatTitle = selectedChat === "mentor" ? "Ментор" : "Менти";
  const selectedChatHint =
    selectedChat === "mentor" ? "Переписка с ментором" : "Переписка с менти";
  const selectedPlaceholder =
    selectedChat === "mentor" ? "Написать ментору" : "Написать менти";

  return (
    <section className="admin-report__section admin-dispute">
      <h3>Спор по консультации</h3>

      {isLoading ? (
        <DescriptionElem className="admin-dispute__state">
          Загрузка спора…
        </DescriptionElem>
      ) : error ? (
        <DescriptionElem className="admin-dispute__state">
          {error}
        </DescriptionElem>
      ) : !dispute ? (
        <DescriptionElem className="admin-dispute__state">
          Спор по этой консультации не найден.
        </DescriptionElem>
      ) : isAssignedToMe ? (
        <>
          {isClosed && (
            <p className="admin-dispute__notice">
              Спор закрыт. Переписка доступна только для чтения.
            </p>
          )}

          {mentorChatId && menteeChatId ? (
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
                  <span className="admin-dispute__chat-option-hint">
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
                  <span className="admin-dispute__chat-option-hint">
                    Переписка с менти
                  </span>
                </button>
              </div>

              <div className="admin-dispute__chat-pane">
                <header className="admin-dispute__chat-pane-head">
                  <span className="admin-dispute__chat-pane-title">
                    {selectedChatTitle}
                  </span>
                  <span className="admin-dispute__chat-pane-hint">
                    {selectedChatHint}
                  </span>
                </header>

                {selectedChatId && (
                  <DisputeChatThread
                    chatId={selectedChatId}
                    isClosed={Boolean(isClosed)}
                    placeholder={selectedPlaceholder}
                    ariaLabel={selectedPlaceholder}
                    modifier="admin"
                    emptyText="Сообщений пока нет."
                  />
                )}
              </div>
            </div>
          ) : (
            <DescriptionElem className="admin-dispute__state">
              Переписки спора пока недоступны.
            </DescriptionElem>
          )}

          {isClosed && dispute.decision && (
            <div className="admin-dispute__decision">
              <strong>
                {dispute.decision === "upheld"
                  ? "Спор удовлетворён"
                  : "Спор отклонён"}
              </strong>

              {dispute.decision_comment && (
                <p className="admin-dispute__decision-comment">
                  {dispute.decision_comment}
                </p>
              )}
            </div>
          )}
        </>
      ) : dispute.admin_id !== undefined ? (
        <p className="admin-dispute__notice">
          Спор уже взят другим администратором.
        </p>
      ) : (
        <p className="admin-dispute__notice">Спор пока не назначен.</p>
      )}
    </section>
  );
};
