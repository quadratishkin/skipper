import {
  useLayoutEffect,
  useRef,
  type RefObject,
  type SubmitEvent,
  type ReactNode,
} from "react";
import { RiSendPlane2Line } from "react-icons/ri";

import { CHAT_MESSAGE_MAX_LENGTH } from "../../../constants/values";
import "./ChatMessageComposer.scss";

type ChatMessageComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  placeholder?: string;
  ariaLabel?: string;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  disabled?: boolean;
  isSending?: boolean;
  hasPayload?: boolean;
  maxRows?: number;
  leading?: ReactNode;
  attachmentPreview?: ReactNode;
};

export const ChatMessageComposer = ({
  value,
  onChange,
  onSubmit,
  placeholder = "Сообщение",
  ariaLabel = "Сообщение",
  textareaRef,
  disabled = false,
  isSending = false,
  maxRows = 5,
  leading,
  attachmentPreview,
}: ChatMessageComposerProps) => {
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = textareaRef ?? fallbackRef;

  useLayoutEffect(() => {
    const input = inputRef.current;

    if (!input) return;

    const styles = window.getComputedStyle(input);
    const lineHeight = Number.parseFloat(styles.lineHeight) || 20;
    const padding =
      Number.parseFloat(styles.paddingTop) +
      Number.parseFloat(styles.paddingBottom);
    const maxHeight = lineHeight * maxRows + padding;

    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, maxHeight)}px`;
    input.style.overflowY = input.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [inputRef, maxRows, value]);

  return (
    <form className="chat-composer" onSubmit={onSubmit}>
      {leading}

      <div className="chat-composer__field">
        {attachmentPreview}
        <textarea
          ref={inputRef}
          className="chat-composer__input"
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            const isMobileLayout =
              window.matchMedia("(max-width: 768px)").matches;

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
          placeholder={placeholder}
          aria-label={ariaLabel}
          maxLength={CHAT_MESSAGE_MAX_LENGTH}
          disabled={disabled || isSending}
        />
      </div>

      <button
        type="submit"
        className="chat-composer__send"
        disabled={!value.trim() || disabled || isSending}
        aria-label="Отправить сообщение"
      >
        <RiSendPlane2Line size={20} aria-hidden="true" />
      </button>
    </form>
  );
};
