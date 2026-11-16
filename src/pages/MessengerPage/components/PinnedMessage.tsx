import { RiCloseLine } from "react-icons/ri";

type PinnedMessageProps = {
  text: string;
  onJump: () => void;
  onHide: () => void;
};

export const PinnedMessage = ({ text, onJump, onHide }: PinnedMessageProps) => (
  <div className="messenger__pinned-sticky">
    <div className="messenger__pinned">
      <button
        type="button"
        className="messenger__pinned-content"
        onClick={onJump}
        title="Перейти к закреплённому сообщению"
      >
        <span className="messenger__pinned-label">Закреплённое сообщение</span>
        <p className="messenger__pinned-text">{text}</p>
      </button>
      <button
        type="button"
        className="messenger__pinned-close"
        onClick={onHide}
        aria-label="Скрыть закреплённое сообщение"
      >
        <RiCloseLine size={20} aria-hidden="true" />
      </button>
    </div>
  </div>
);
