import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  RiArrowLeftSLine,
  RiAttachmentLine,
  RiCloseLine,
  RiDownloadLine,
  RiScales3Line,
  RiSendPlane2Line,
} from "react-icons/ri";
import { useNavigate } from "react-router";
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
import {
  getConsultations,
  type Consultation,
} from "../../../api/consultations";
import { getMyDisputes, type Dispute } from "../../../api/disputes";
import { ROUTES } from "../../../constants/routes";
import { useAuth } from "../../../hooks/useAuth";
import { useChatWebSocket } from "../../../hooks/useChatWebSocket";
import { UserRole } from "../../../types/user";
import "./DisputeChatWidget.scss";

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

const getDisputeTitle = (
  dispute: Dispute,
  consultations: Record<number, Consultation>,
): string => {
  if (dispute.target_type === "review") return "Спор по отзыву";

  return (
    consultations[dispute.target_id]?.offer.title ??
    `Консультация #${dispute.target_id}`
  );
};

export const DisputeChatWidget = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { subscribe } = useChatWebSocket();
  const isAllowed =
    user?.role === UserRole.MENTOR || user?.role === UserRole.MENTEE;
  const [isOpen, setIsOpen] = useState(false);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [consultations, setConsultations] = useState<
    Record<number, Consultation>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDisputeId, setSelectedDisputeId] = useState<number | null>(
    null,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<
    number | null
  >(null);

  const selectedDispute =
    disputes.find((dispute) => dispute.id === selectedDisputeId) ?? null;
  const chatId = selectedDispute
    ? selectedDispute.target_type === "consultation"
      ? user?.id === selectedDispute.mentor_id
        ? selectedDispute.mentor_chat_id
        : selectedDispute.mentee_chat_id
      : selectedDispute.chat_id
    : undefined;
  const isClosed = selectedDispute?.status === "closed";
  const openDisputesCount = disputes.filter(
    (dispute) => dispute.status === "open",
  ).length;

  const fetchDisputes = useCallback(async () => {
    const [items, loadedConsultations] = await Promise.all([
      getMyDisputes(),
      getConsultations().catch(() => []),
    ]);
    const consultationsById = loadedConsultations.reduce<
      Record<number, Consultation>
    >((acc, consultation) => {
      acc[consultation.id] = consultation;
      return acc;
    }, {});

    return { items, consultationsById };
  }, []);

  const loadDisputes = useCallback(async () => {
    try {
      const { items, consultationsById } = await fetchDisputes();

      setDisputes(items);
      setConsultations(consultationsById);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Не удалось загрузить споры"));
    } finally {
      setIsLoading(false);
    }
  }, [fetchDisputes]);

  const fetchMessages = useCallback(async (id: number) => {
    const history = await getChatMessages(id);
    const lastMessage = history.messages[history.messages.length - 1];

    if (lastMessage) {
      void markChatRead(id, lastMessage.id).catch(() => {
        // Отметка прочтения не критична для работы виджета.
      });
    }

    return history.messages;
  }, []);

  const loadMessages = useCallback(
    async (id: number) => {
      try {
        setMessages(await fetchMessages(id));
      } catch (requestError) {
        toast.error(
          getApiErrorMessage(requestError, "Не удалось загрузить чат"),
        );
      }
    },
    [fetchMessages],
  );

  useEffect(() => {
    if (!isAllowed) return;

    let isCancelled = false;

    const load = async () => {
      try {
        const { items, consultationsById } = await fetchDisputes();

        if (!isCancelled) {
          setDisputes(items);
          setConsultations(consultationsById);
          setError(null);
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить споры"),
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
  }, [fetchDisputes, isAllowed]);

  useEffect(() => {
    if (!isOpen || !chatId) return;

    let isCancelled = false;

    const load = async () => {
      try {
        const loadedMessages = await fetchMessages(chatId);

        if (!isCancelled) setMessages(loadedMessages);
      } catch (requestError) {
        if (!isCancelled) {
          toast.error(
            getApiErrorMessage(requestError, "Не удалось загрузить чат"),
          );
        }
      }
    };

    void load();

    return () => {
      isCancelled = true;
    };
  }, [chatId, fetchMessages, isOpen]);

  useEffect(() => {
    if (!isOpen || !chatId) return;

    return subscribe((event) => {
      if (event.event === "message.created" && event.data.chat_id === chatId) {
        void loadMessages(chatId);
      }
    });
  }, [chatId, isOpen, loadMessages, subscribe]);

  if (!isAllowed) return null;

  const handleToggle = () => {
    const next = !isOpen;

    setIsOpen(next);

    if (next) {
      void loadDisputes();
    }
  };

  const handleSelectDispute = (dispute: Dispute) => {
    setSelectedDisputeId(dispute.id);
    setMessages([]);
    setMessageText("");
    setAttachment(null);
  };

  const handleBack = () => {
    setSelectedDisputeId(null);
    setMessages([]);
    setMessageText("");
    setAttachment(null);
  };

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

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = messageText.trim();

    if (!chatId || !text || isClosed || isSending) return;

    setIsSending(true);

    try {
      await createChatMessage(chatId, text, undefined, attachment ?? undefined);
      setMessageText("");
      setAttachment(null);
      await loadMessages(chatId);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось отправить сообщение"),
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleDownloadAttachment = async (item: ChatAttachment) => {
    if (!chatId || downloadingAttachmentId !== null) return;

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
    <div className="dispute-widget">
      {isOpen && (
        <section className="dispute-widget__panel" aria-label="Споры">
          <header className="dispute-widget__head">
            <h2 className="dispute-widget__title">Оспариваемые ситуации</h2>

            <button
              type="button"
              className="dispute-widget__icon-button"
              onClick={() => setIsOpen(false)}
              aria-label="Закрыть споры"
            >
              <RiCloseLine size={20} aria-hidden="true" />
            </button>
          </header>

          {selectedDispute ? (
            <>
              <button
                type="button"
                className="dispute-widget__back"
                onClick={handleBack}
              >
                <RiArrowLeftSLine size={18} aria-hidden="true" />К списку споров
              </button>

              <div className="dispute-widget__dispute">
                <div className="dispute-widget__dispute-head">
                  <span className="dispute-widget__dispute-title">
                    {getDisputeTitle(selectedDispute, consultations)}
                  </span>
                  <span
                    className={`dispute-widget__status dispute-widget__status--${selectedDispute.status}`}
                  >
                    {selectedDispute.status === "open" ? "Открыт" : "Закрыт"}
                  </span>
                </div>
                <p className="dispute-widget__reason">
                  {selectedDispute.reason}
                </p>

                {selectedDispute.target_type === "consultation" && (
                  <button
                    type="button"
                    className="dispute-widget__consultation-link"
                    onClick={() => {
                      navigate(
                        `${ROUTES.consultationOffers}?consultation=${selectedDispute.target_id}`,
                      );
                      setIsOpen(false);
                    }}
                  >
                    Перейти к консультации
                  </button>
                )}
              </div>

              {chatId ? (
                <>
                  <div className="dispute-widget__messages">
                    {messages.length === 0 ? (
                      <p className="dispute-widget__empty-chat">
                        Сообщений пока нет. Напишите администратору.
                      </p>
                    ) : (
                      messages.map((message) => {
                        const isOwn = message.sender_id === user?.id;
                        const attachments = getMessageAttachments(message);

                        return (
                          <article
                            className={`dispute-widget__message${
                              isOwn ? " dispute-widget__message--own" : ""
                            }`}
                            key={message.id}
                          >
                            <p className="dispute-widget__message-text">
                              {getMessageText(message)}
                            </p>

                            {attachments.map((item) => (
                              <button
                                type="button"
                                className="dispute-widget__attachment"
                                key={item.id}
                                onClick={() =>
                                  void handleDownloadAttachment(item)
                                }
                                disabled={downloadingAttachmentId === item.id}
                              >
                                <RiDownloadLine size={14} aria-hidden="true" />
                                {downloadingAttachmentId === item.id
                                  ? "Скачивание..."
                                  : item.filename}
                              </button>
                            ))}

                            <span className="dispute-widget__message-time">
                              {formatMessageTime(message.created_at)}
                            </span>
                          </article>
                        );
                      })
                    )}
                  </div>

                  {isClosed ? (
                    <p className="dispute-widget__closed-note">
                      Спор закрыт. Новые сообщения недоступны.
                    </p>
                  ) : (
                    <form
                      className="dispute-widget__composer"
                      onSubmit={handleSend}
                    >
                      <input
                        id="dispute-attachment"
                        type="file"
                        className="visually-hidden"
                        accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.avif,.heic,.heif"
                        onChange={handleFileChange}
                      />
                      <label
                        className="dispute-widget__attach"
                        htmlFor="dispute-attachment"
                        title="Прикрепить файл"
                      >
                        <RiAttachmentLine size={18} aria-hidden="true" />
                      </label>

                      <div className="dispute-widget__composer-main">
                        {attachment && (
                          <span className="dispute-widget__file">
                            {attachment.name}
                            <button
                              type="button"
                              onClick={() => setAttachment(null)}
                              aria-label="Убрать файл"
                            >
                              <RiCloseLine size={12} aria-hidden="true" />
                            </button>
                          </span>
                        )}

                        <textarea
                          className="dispute-widget__input"
                          rows={2}
                          value={messageText}
                          onChange={(event) =>
                            setMessageText(event.target.value)
                          }
                          placeholder="Напишите администратору"
                          aria-label="Сообщение администратору"
                        />
                      </div>

                      <button
                        type="submit"
                        className="dispute-widget__send"
                        disabled={!messageText.trim() || isSending}
                        aria-label="Отправить сообщение"
                      >
                        <RiSendPlane2Line size={18} aria-hidden="true" />
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <p className="dispute-widget__empty-chat">
                  Чат с администратором пока недоступен.
                </p>
              )}
            </>
          ) : isLoading ? (
            <p className="dispute-widget__empty-chat">Загрузка споров…</p>
          ) : error ? (
            <p className="dispute-widget__empty-chat">{error}</p>
          ) : disputes.length === 0 ? (
            <p className="dispute-widget__empty-chat">У вас нет споров</p>
          ) : (
            <div className="dispute-widget__list">
              {disputes.map((dispute) => (
                <button
                  type="button"
                  className="dispute-widget__item"
                  key={dispute.id}
                  onClick={() => handleSelectDispute(dispute)}
                >
                  <span className="dispute-widget__item-title">
                    {getDisputeTitle(dispute, consultations)}
                  </span>
                  <span
                    className={`dispute-widget__status dispute-widget__status--${dispute.status}`}
                  >
                    {dispute.status === "open" ? "Открыт" : "Закрыт"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        className="dispute-widget__toggle"
        onClick={handleToggle}
        aria-label="Открыть споры"
        aria-expanded={isOpen}
      >
        <RiScales3Line size={24} aria-hidden="true" />
        {openDisputesCount > 0 && (
          <span className="dispute-widget__badge">{openDisputesCount}</span>
        )}
      </button>
    </div>
  );
};
