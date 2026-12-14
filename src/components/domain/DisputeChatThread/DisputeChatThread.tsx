import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type SubmitEvent,
} from "react";
import { RiAttachmentLine, RiDownloadLine } from "react-icons/ri";
import { toast } from "sonner";

import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  createChatMessage,
  downloadChatAttachment,
  getChatMessages,
  markChatRead,
  type ChatAttachment,
  type ChatMessage,
} from "../../../api/chats";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { useAuth } from "../../../hooks/useAuth";
import { useChatWebSocket } from "../../../hooks/useChatWebSocket";
import {
  ATTACHMENT_ACCEPT,
  isAllowedAttachmentFile,
  MAX_ATTACHMENT_FILE_SIZE,
  MAX_ATTACHMENT_FILE_SIZE_MB,
} from "../../../utils/attachments";
import { formatTime } from "../../../utils/formatters";
import { ChatMessageComposer } from "../../ui/ChatMessageComposer/ChatMessageComposer";
import { FileChip } from "../../ui/FileChip/FileChip";
import "./DisputeChatThread.scss";

const getMessageText = (message: ChatMessage): string =>
  message.type === "text"
    ? message.text
    : `Предложение консультации: ${message.offer.title}`;

const getMessageAttachments = (message: ChatMessage): ChatAttachment[] =>
  message.type === "text" ? (message.attachments ?? []) : [];

const mergeChatMessages = (
  current: ChatMessage[],
  incoming: ChatMessage[],
  preferIncoming = true,
): ChatMessage[] => {
  const messagesById = new Map<number, ChatMessage>();

  current.forEach((message) => messagesById.set(message.id, message));
  incoming.forEach((message) => {
    if (preferIncoming || !messagesById.has(message.id)) {
      messagesById.set(message.id, message);
    }
  });

  return [...messagesById.values()].sort(
    (first, second) =>
      first.created_at.localeCompare(second.created_at) || first.id - second.id,
  );
};

type DisputeChatThreadProps = {
  chatId: number;
  isClosed: boolean;
  placeholder: string;
  ariaLabel?: string;
  modifier: "widget" | "admin";
  emptyText?: string;
};

export const DisputeChatThread = ({
  chatId,
  isClosed,
  placeholder,
  ariaLabel = placeholder,
  modifier,
  emptyText = "Сообщений пока нет.",
}: DisputeChatThreadProps) => {
  const { user } = useAuth();
  const { subscribe } = useChatWebSocket();
  const attachmentInputId = useId();
  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const dragDepthRef = useRef(0);
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<
    number | null
  >(null);

  const fetchMessages = useCallback(async () => {
    const history = await getChatMessages(chatId);
    const lastMessage = history.messages[history.messages.length - 1];

    if (lastMessage) {
      void markChatRead(chatId, lastMessage.id).catch(() => {
        // Отметка прочтения не критична для работы чата.
      });
    }

    return history.messages;
  }, [chatId]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const { isLoading, error } = useAsyncData(fetchMessages, {
    requestKey: chatId,
    errorMessage: "Не удалось загрузить чат",
    onSuccess: (loadedMessages) => {
      setMessages((current) =>
        mergeChatMessages(loadedMessages, current, true),
      );
    },
  });

  useEffect(
    () =>
      subscribe((event) => {
        if (
          event.event !== "message.created" ||
          event.data.chat_id !== chatId
        ) {
          return;
        }

        setMessages((current) =>
          mergeChatMessages(current, [event.data.message]),
        );

        if (document.visibilityState === "visible") {
          void markChatRead(chatId, event.data.message.id).catch(() => {
            // Отметка прочтения не критична для работы чата.
          });
        }
      }),
    [chatId, subscribe],
  );

  const applyAttachment = (file: File) => {
    if (!isAllowedAttachmentFile(file)) {
      toast.error("Можно прикрепить только изображение или PDF.");
      return;
    }

    if (file.size > MAX_ATTACHMENT_FILE_SIZE) {
      toast.error(`Файл больше ${MAX_ATTACHMENT_FILE_SIZE_MB} МБ.`);
      return;
    }

    setAttachment(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    event.target.value = "";

    if (file) applyAttachment(file);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (isClosed) return;

    event.preventDefault();

    if (!Array.from(event.dataTransfer.types).includes("Files")) return;

    dragDepthRef.current += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!isClosed) {
      event.dataTransfer.dropEffect = "copy";
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (isClosed) return;

    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);

    if (dragDepthRef.current === 0) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragOver(false);

    if (isClosed) return;

    const file = event.dataTransfer.files?.[0];

    if (file) applyAttachment(file);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = messageText.trim();

    if ((!text && !attachment) || isSending || isClosed) return;

    setIsSending(true);

    try {
      const savedMessage = await createChatMessage(
        chatId,
        text,
        undefined,
        attachment ?? undefined,
      );

      setMessages((current) => mergeChatMessages(current, [savedMessage]));
      setMessageText("");
      setAttachment(null);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось отправить сообщение"),
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleDownloadAttachment = async (item: ChatAttachment) => {
    if (downloadingAttachmentId !== null) return;

    setDownloadingAttachmentId(item.id);

    try {
      await downloadChatAttachment(chatId, item);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось скачать вложение"),
      );
    } finally {
      setDownloadingAttachmentId(null);
    }
  };

  return (
    <div
      className={`dispute-chat dispute-chat--${modifier}${
        isDragOver ? " dispute-chat--dragover" : ""
      }`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragOver && !isClosed && (
        <div className="dispute-chat__drop-overlay" aria-hidden="true">
          <RiAttachmentLine size={24} aria-hidden="true" />
          <span>Отпустите файл, чтобы прикрепить</span>
        </div>
      )}

      <div className="dispute-chat__messages">
        {isLoading ? (
          <p className="dispute-chat__empty">Загрузка сообщений…</p>
        ) : error ? (
          <p className="dispute-chat__empty">{error}</p>
        ) : messages.length === 0 ? (
          <p className="dispute-chat__empty">{emptyText}</p>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender_id === user?.id;
            const attachments = getMessageAttachments(message);
            const text = getMessageText(message);

            return (
              <article
                className={`dispute-chat__message${
                  isOwn ? " dispute-chat__message--own" : ""
                }`}
                key={message.id}
              >
                {text && <p className="dispute-chat__message-text">{text}</p>}

                {attachments.map((item) => (
                  <button
                    type="button"
                    className="dispute-chat__attachment"
                    key={item.id}
                    onClick={() => void handleDownloadAttachment(item)}
                    disabled={downloadingAttachmentId === item.id}
                  >
                    <RiDownloadLine size={14} aria-hidden="true" />
                    {downloadingAttachmentId === item.id
                      ? "Скачивание..."
                      : item.filename}
                  </button>
                ))}

                <span className="dispute-chat__time">
                  {formatTime(message.created_at)}
                </span>
              </article>
            );
          })
        )}
      </div>

      {isClosed ? (
        <p className="dispute-chat__closed">
          Спор закрыт. Новые сообщения недоступны.
        </p>
      ) : (
        <ChatMessageComposer
          value={messageText}
          onChange={setMessageText}
          onSubmit={handleSubmit}
          placeholder={placeholder}
          ariaLabel={ariaLabel}
          isSending={isSending}
          hasPayload={attachment !== null}
          maxRows={5}
          leading={
            <>
              <input
                id={attachmentInputId}
                type="file"
                className="visually-hidden"
                accept={ATTACHMENT_ACCEPT}
                onChange={handleFileChange}
              />
              <label
                className="dispute-chat__attach"
                htmlFor={attachmentInputId}
                title="Прикрепить файл"
              >
                <RiAttachmentLine size={18} aria-hidden="true" />
              </label>
            </>
          }
          attachmentPreview={
            attachment ? (
              <FileChip
                className="dispute-chat__file"
                filename={attachment.name}
                onRemove={() => setAttachment(null)}
                removeLabel="Убрать файл"
              />
            ) : null
          }
        />
      )}
    </div>
  );
};
