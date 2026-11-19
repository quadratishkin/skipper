import { RiPushpin2Line } from "react-icons/ri";

import { MessengerProposal } from "./MessengerProposal";
import { getInitials } from "../../../utils/formatters";
import type { MessengerMessage, MessengerOfferStatus } from "../types";

type MessengerMessageProps = {
  message: MessengerMessage;
  chatName: string;
  isOwn: boolean;
  isPinned: boolean;
  isHighlighted: boolean;
  refCallback: (element: HTMLDivElement | null) => void;
  onProposalStatusChange: (
    messageId: string,
    status: MessengerOfferStatus,
  ) => void;
};

export const MessengerMessageItem = ({
  message,
  chatName,
  isOwn,
  isPinned,
  isHighlighted,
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
          {getInitials(chatName)}
        </span>
      )}

      {isProposal ? (
        <MessengerProposal
          offer={message.offer}
          time={message.time}
          isOwn={isOwn}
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
          </div>
        </div>
      )}
    </div>
  );
};
