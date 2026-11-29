import { RiArrowLeftLine } from "react-icons/ri";

import { getInitials } from "../../../utils/formatters";

type MessengerChatHeaderProps = {
  chatName: string;
  avatarUrl?: string | null;
  isMentor: boolean;
  canProposeOffer: boolean;
  onBack: () => void;
  onOpenOffer: () => void;
};

export const MessengerChatHeader = ({
  chatName,
  avatarUrl,
  isMentor,
  canProposeOffer,
  onBack,
  onOpenOffer,
}: MessengerChatHeaderProps) => (
  <header className="messenger__chat-header">
    <div className="messenger__chat-person">
      <button
        type="button"
        className="messenger__chat-back"
        onClick={onBack}
        aria-label="Вернуться к списку чатов"
      >
        <RiArrowLeftLine size={24} aria-hidden="true" />
      </button>

      <span
        className="messenger__avatar messenger__avatar--header"
        aria-hidden="true"
      >
        {avatarUrl ? (
          <img className="messenger__avatar-image" src={avatarUrl} alt="" />
        ) : (
          getInitials(chatName)
        )}
      </span>
      <span className="messenger__chat-name">{chatName}</span>
    </div>

    {isMentor && (
      <button
        type="button"
        className="messenger__offer-button"
        title={
          canProposeOffer
            ? "Предложить консультацию"
            : "Сначала отправьте сообщение в чат"
        }
        onClick={onOpenOffer}
        disabled={!canProposeOffer}
      >
        Выдвинуть предложение
      </button>
    )}
  </header>
);
