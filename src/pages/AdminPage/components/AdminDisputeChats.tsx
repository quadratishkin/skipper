import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { RiAttachmentLine, RiCloseLine, RiDownloadLine } from "react-icons/ri";
import { toast } from "sonner";

import { CloseDisputeModal } from "./CloseDisputeModal";
import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  createChatMessage,
  downloadChatAttachment,
  getChatMessages,
  markChatRead,
  type ChatAttachment,
  type ChatMessage,
} from "../../../api/chats";
import {
  claimAdminDispute,
  closeAdminDispute,
  getAdminDisputes,
  getDispute,
  type Dispute,
  type DisputeDecision,
} from "../../../api/disputes";
import { ChatMessageComposer } from "../../../components/ui/ChatMessageComposer/ChatMessageComposer";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { useAuth } from "../../../hooks/useAuth";
import { useChatWebSocket } from "../../../hooks/useChatWebSocket";
import "./AdminDisputeChats.scss";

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

const findDisputeByConsultation = async (
  consultationId: number,
): Promise<Dispute | null> => {
  const findMatch = (items: Dispute[]) =>
    items.find(
      (dispute) =>
        dispute.target_type === "consultation" &&
        dispute.target_id === consultationId,
    ) ?? null;

  const openDisputes = await getAdminDisputes("open");
  const openMatch = findMatch(openDisputes);

  if (openMatch) return openMatch;

  const closedDisputes = await getAdminDisputes("closed");

  return findMatch(closedDisputes);
};

type AdminDisputeChatWindowProps = {
  chatId: number;
  title: string;
  placeholder: string;
  isClosed: boolean;
};

const AdminDisputeChatWindow = ({
  chatId,
  title,
  placeholder,
  isClosed,
}: AdminDisputeChatWindowProps) => {
  const { user } = useAuth();
  const { subscribe } = useChatWebSocket();
  const attachmentInputId = useId();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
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

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    event.target.value = "";

    if (!file) return;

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
    <article className="admin-dispute-chat">
      <header className="admin-dispute-chat__head">
        <h4 className="admin-dispute-chat__title">{title}</h4>
      </header>

      <div className="admin-dispute-chat__messages">
        {isLoading ? (
          <p className="admin-dispute-chat__empty">Загрузка сообщений…</p>
        ) : error ? (
          <p className="admin-dispute-chat__empty">{error}</p>
        ) : messages.length === 0 ? (
          <p className="admin-dispute-chat__empty">Сообщений пока нет.</p>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender_id === user?.id;
            const attachments = getMessageAttachments(message);

            return (
              <article
                className={`admin-dispute-chat__message${
                  isOwn ? " admin-dispute-chat__message--own" : ""
                }`}
                key={message.id}
              >
                <p className="admin-dispute-chat__message-text">
                  {getMessageText(message)}
                </p>

                {attachments.map((item) => (
                  <button
                    type="button"
                    className="admin-dispute-chat__attachment"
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

                <span className="admin-dispute-chat__time">
                  {formatMessageTime(message.created_at)}
                </span>
              </article>
            );
          })
        )}
      </div>

      {isClosed ? (
        <p className="admin-dispute-chat__closed">
          Спор закрыт. Новые сообщения недоступны.
        </p>
      ) : (
        <ChatMessageComposer
          value={messageText}
          onChange={setMessageText}
          onSubmit={handleSubmit}
          placeholder={placeholder}
          ariaLabel={placeholder}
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
                className="admin-dispute-chat__attach"
                htmlFor={attachmentInputId}
                title="Прикрепить файл"
              >
                <RiAttachmentLine size={18} aria-hidden="true" />
              </label>
            </>
          }
          attachmentPreview={
            attachment ? (
              <span className="admin-dispute-chat__file">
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
    </article>
  );
};

type AdminDisputeChatsProps = {
  consultationId: number;
};

export const AdminDisputeChats = ({
  consultationId,
}: AdminDisputeChatsProps) => {
  const { user } = useAuth();
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const loadDispute = useCallback(async () => {
    const found = await findDisputeByConsultation(consultationId);

    if (!found) return null;
    if (found.admin_id === user?.id) return getDispute(found.id);

    return found;
  }, [consultationId, user?.id]);

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      try {
        const loadedDispute = await loadDispute();

        if (!isCancelled) {
          setDispute(loadedDispute);
          setError(null);
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить спор"),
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
  }, [loadDispute]);

  const handleClaim = async () => {
    if (!dispute || isClaiming) return;

    setIsClaiming(true);

    try {
      setDispute(await claimAdminDispute(dispute.id));
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось взять спор в работу"),
      );
    } finally {
      setIsClaiming(false);
    }
  };

  const handleCloseDispute = async (
    decision: DisputeDecision,
    comment: string,
  ) => {
    if (!dispute || isClosing) return;

    setIsClosing(true);

    try {
      setDispute(await closeAdminDispute(dispute.id, decision, comment));
      setIsCloseModalOpen(false);
      toast.success("Спор завершён");
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось завершить спор"),
      );
    } finally {
      setIsClosing(false);
    }
  };

  const isAssignedToMe =
    user !== null && dispute !== null && dispute.admin_id === user.id;
  const isClosed = dispute?.status === "closed";

  return (
    <section className="admin-report__section admin-dispute">
      <div className="admin-dispute__head">
        <h3>Спор по консультации</h3>

        <div className="admin-dispute__head-actions">
          {dispute && (
            <span
              className={`admin-report__status admin-report__status--${dispute.status}`}
            >
              {dispute.status === "open" ? "Открыт" : "Закрыт"}
            </span>
          )}

          {isAssignedToMe && !isClosed && (
            <button
              type="button"
              className="admin-dispute__close-button"
              onClick={() => setIsCloseModalOpen(true)}
            >
              Завершить спор
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <DescriptionElem className="admin-dispute__state">
          Загрузка спора…
        </DescriptionElem>
      ) : error ? (
        <DescriptionElem className="admin-dispute__state">
          {error}
        </DescriptionElem>
      ) : !dispute ? (
        <DescriptionElem className="admin-dispute__state">
          Спор по этой консультации не найден.
        </DescriptionElem>
      ) : isAssignedToMe ? (
        <>
          {isClosed && (
            <p className="admin-dispute__notice">
              Спор закрыт. Переписка доступна только для чтения.
            </p>
          )}

          {dispute.mentor_chat_id && dispute.mentee_chat_id ? (
            <div className="admin-dispute__chats">
              <AdminDisputeChatWindow
                chatId={dispute.mentor_chat_id}
                title="Ментор"
                placeholder="Написать ментору"
                isClosed={Boolean(isClosed)}
              />
              <AdminDisputeChatWindow
                chatId={dispute.mentee_chat_id}
                title="Менти"
                placeholder="Написать менти"
                isClosed={Boolean(isClosed)}
              />
            </div>
          ) : (
            <DescriptionElem className="admin-dispute__state">
              Переписки спора пока недоступны.
            </DescriptionElem>
          )}

          {isClosed && dispute.decision && (
            <div className="admin-dispute__decision">
              <strong>
                {dispute.decision === "upheld"
                  ? "Спор удовлетворён"
                  : "Спор отклонён"}
              </strong>

              {dispute.decision_comment && (
                <p className="admin-dispute__decision-comment">
                  {dispute.decision_comment}
                </p>
              )}
            </div>
          )}
        </>
      ) : dispute.admin_id !== undefined ? (
        <p className="admin-dispute__notice">
          Спор уже взят другим администратором.
        </p>
      ) : (
        <div className="admin-dispute__claim">
          <p className="admin-dispute__notice">
            Чтобы открыть переписки со сторонами, возьмите спор в работу.
          </p>
          <button
            type="button"
            className="admin-dispute__claim-button"
            onClick={() => void handleClaim()}
            disabled={isClaiming}
          >
            {isClaiming ? "Берём в работу…" : "Взять спор в работу"}
          </button>
        </div>
      )}

      {isCloseModalOpen && dispute && (
        <CloseDisputeModal
          isSubmitting={isClosing}
          onClose={() => {
            if (!isClosing) setIsCloseModalOpen(false);
          }}
          onSubmit={handleCloseDispute}
        />
      )}
    </section>
  );
};
