import type { RefObject, SubmitEvent } from "react";
import { RiSendPlane2Line } from "react-icons/ri";

type MessengerComposerProps = {
  composerRef: RefObject<HTMLTextAreaElement | null>;
  message: string;
  onChange: (value: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
};

export const MessengerComposer = ({
  composerRef,
  message,
  onChange,
  onSubmit,
}: MessengerComposerProps) => (
  <form className="messenger__composer" onSubmit={onSubmit}>
    <textarea
      ref={composerRef}
      className="messenger__composer-input"
      rows={1}
      value={message}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        const isMobileLayout = window.matchMedia("(max-width: 768px)").matches;

        if (
          event.key === "Enter" &&
          !event.shiftKey &&
          !event.nativeEvent.isComposing &&
          !isMobileLayout
        ) {
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }
      }}
      placeholder="Сообщение"
      aria-label="Сообщение"
    />
    <button
      type="submit"
      className="messenger__composer-send"
      disabled={!message.trim()}
      aria-label="Отправить сообщение"
    >
      <RiSendPlane2Line size={20} aria-hidden="true" />
    </button>
  </form>
);
