import { RiArrowLeftLine } from "react-icons/ri";
import { Link } from "react-router";

import { ROUTES } from "../../../constants/routes";
import { getInitials } from "../../../utils/formatters";

type MessengerChatHeaderProps = {
  chatName: string;
  avatarUrl?: string | null;
  peerId?: number;
  isMentor: boolean;
  canProposeOffer: boolean;
  onBack: () => void;
  onOpenOffer: () => void;
};

export const MessengerChatHeader = ({
  chatName,
  avatarUrl,
  peerId,
  isMentor,
  canProposeOffer,
  onBack,
  onOpenOffer,
}: MessengerChatHeaderProps) => {
  const personContent = (
    <>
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
    </>
  );

  return (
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

        {peerId != null ? (
          <Link
            className="messenger__chat-profile-link"
            to={ROUTES.mentor(String(peerId))}
            aria-label={`Открыть профиль: ${chatName}`}
            title={`Открыть профиль: ${chatName}`}
          >
            {personContent}
          </Link>
        ) : (
          personContent
        )}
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
};
