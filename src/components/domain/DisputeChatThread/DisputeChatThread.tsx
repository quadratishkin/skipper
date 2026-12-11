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
import { RiAttachmentLine, RiCloseLine, RiDownloadLine } from "react-icons/ri";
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
import { useAuth } from "../../../hooks/useAuth";
import { useChatWebSocket } from "../../../hooks/useChatWebSocket";
import { ChatMessageComposer } from "../../ui/ChatMessageComposer/ChatMessageComposer";
import "./DisputeChatThread.scss";

const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

const getMessageText = (message: ChatMessage): string =>
  message.type === "text"
    ? message.text
    : `Предложение консультации: ${message.offer.title}`;

const getMessageAttachments = (message: ChatMessage): ChatAttachment[] =>
  message.type === "text" ? (message.attachments ?? []) : [];

const formatMessageTime = (value: string): string =>
  new Date(value).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });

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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      try {
        const loadedMessages = await fetchMessages();

        if (!isCancelled) {
          setMessages(loadedMessages);
          setError(null);
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить чат"),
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
  }, [fetchMessages]);

  useEffect(
    () =>
      subscribe((event) => {
        if (
          event.event !== "message.created" ||
          event.data.chat_id !== chatId
        ) {
          return;
        }

        void fetchMessages()
          .then(setMessages)
          .catch(() => {
            // Сокет может прислать сообщение раньше, чем история станет доступна.
          });
      }),
    [chatId, fetchMessages, subscribe],
  );

  const applyAttachment = (file: File) => {
    const isAllowedType =
      ALLOWED_ATTACHMENT_TYPES.has(file.type) ||
      /\.(jpe?g|png|gif|webp|avif|heic|heif|pdf)$/i.test(file.name);

    if (!isAllowedType) {
      toast.error("Можно прикрепить только изображение или PDF.");
      return;
    }

    if (file.size > MAX_ATTACHMENT_SIZE) {
      toast.error("Файл больше 5 МБ.");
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

    if (!text || isSending || isClosed) return;

    setIsSending(true);

    try {
      await createChatMessage(chatId, text, undefined, attachment ?? undefined);
      setMessageText("");
      setAttachment(null);
      setMessages(await fetchMessages());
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

            return (
              <article
                className={`dispute-chat__message${
                  isOwn ? " dispute-chat__message--own" : ""
                }`}
                key={message.id}
              >
                <p className="dispute-chat__message-text">
                  {getMessageText(message)}
                </p>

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
                  {formatMessageTime(message.created_at)}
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
          maxRows={5}
          leading={
            <>
              <input
                id={attachmentInputId}
                type="file"
                className="visually-hidden"
                accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.avif,.heic,.heif"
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
              <span className="dispute-chat__file">
                {attachment.name}
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  aria-label="Убрать файл"
                >
                  <RiCloseLine size={12} aria-hidden="true" />
                </button>
              </span>
            ) : null
          }
        />
      )}
    </div>
  );
};
