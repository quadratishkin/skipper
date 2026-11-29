import {
  RiCheckDoubleLine,
  RiCheckLine,
  RiLoader4Line,
  RiPushpin2Line,
} from "react-icons/ri";

import { MessengerProposal } from "./MessengerProposal";
import { getInitials } from "../../../utils/formatters";
import type {
  MessengerMessage,
  MessengerMessageDeliveryStatus,
  MessengerOfferStatus,
} from "../types";

type MessengerMessageProps = {
  message: MessengerMessage;
  chatName: string;
  chatAvatarUrl?: string | null;
  isOwn: boolean;
  isPinned: boolean;
  isHighlighted: boolean;
  isProposalUpdating: boolean;
  deliveryStatus?: MessengerMessageDeliveryStatus;
  refCallback: (element: HTMLDivElement | null) => void;
  onProposalStatusChange: (
    messageId: string,
    status: MessengerOfferStatus,
  ) => void;
};

export const MessengerMessageItem = ({
  message,
  chatName,
  chatAvatarUrl,
  isOwn,
  isPinned,
  isHighlighted,
  isProposalUpdating,
  deliveryStatus,
  refCallback,
  onProposalStatusChange,
}: MessengerMessageProps) => {
  const isProposal = message.type === "consultation_proposal";

  return (
    <div
      ref={refCallback}
      className={`messenger__message${isOwn ? " messenger__message--own" : ""}${
        isProposal ? " messenger__message--proposal" : ""
      }${isHighlighted ? " messenger__message--highlighted" : ""}`}
    >
      {!isOwn && (
        <span
          className="messenger__avatar messenger__avatar--message"
          aria-hidden="true"
        >
          {chatAvatarUrl ? (
            <img
              className="messenger__avatar-image"
              src={chatAvatarUrl}
              alt=""
            />
          ) : (
            getInitials(chatName)
          )}
        </span>
      )}

      {isProposal ? (
        <MessengerProposal
          offer={message.offer}
          time={message.time}
          isOwn={isOwn}
          isUpdating={isProposalUpdating}
          onStatusChange={(status) =>
            onProposalStatusChange(message.id, status)
          }
        />
      ) : (
        <div className="messenger__message-content">
          <p className="messenger__message-text">{message.text}</p>
          <div className="messenger__message-meta">
            {isPinned && (
              <span
                className="messenger__message-pin"
                title="Закреплённое сообщение"
                aria-label="Закреплённое сообщение"
              >
                <RiPushpin2Line size={12} aria-hidden="true" />
              </span>
            )}

            <span className="messenger__message-time">{message.time}</span>

            {isOwn && deliveryStatus && (
              <span
                className={`messenger__message-status messenger__message-status--${deliveryStatus}`}
                aria-label={
                  deliveryStatus === "sending"
                    ? "Отправляется"
                    : deliveryStatus === "read"
                      ? "Прочитано"
                      : "Отправлено"
                }
                title={
                  deliveryStatus === "sending"
                    ? "Отправляется"
                    : deliveryStatus === "read"
                      ? "Прочитано"
                      : "Отправлено"
                }
              >
                {deliveryStatus === "sending" && (
                  <RiLoader4Line
                    className="messenger__message-status-spinner"
                    size={13}
                    aria-hidden="true"
                  />
                )}
                {deliveryStatus === "sent" && (
                  <RiCheckLine size={14} aria-hidden="true" />
                )}
                {deliveryStatus === "read" && (
                  <RiCheckDoubleLine size={14} aria-hidden="true" />
                )}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
