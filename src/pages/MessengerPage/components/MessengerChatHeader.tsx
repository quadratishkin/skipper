import { RiArrowLeftLine } from "react-icons/ri";
import { Link } from "react-router";

import { Avatar } from "../../../components/ui/Avatar/Avatar";
import { ROUTES } from "../../../constants/routes";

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
      <Avatar src={avatarUrl} name={chatName} size={40} color="accent" />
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
