import { Fragment, useState } from "react";
import { useLocation } from "react-router";

import { MessengerChatHeader } from "./components/MessengerChatHeader";
import { MessengerChatList } from "./components/MessengerChatList";
import { MessengerMessageItem } from "./components/MessengerMessage";
import { PinnedMessage } from "./components/PinnedMessage";
import { ConsultationOfferModal } from "./ConsultationOfferModal";
import type { MessengerLocationState } from "./types";
import { useMessengerChats } from "./useMessengerChats";
import { useMessengerMessages } from "./useMessengerMessages";
import { useMessengerOffers } from "./useMessengerOffers";
import { useMessengerView } from "./useMessengerView";
import { getMessagePreview, getServerMessageId } from "./utils";
import { ChatMessageComposer } from "../../components/ui/ChatMessageComposer/ChatMessageComposer";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { useAuth } from "../../hooks/useAuth";
import { useChatWebSocket } from "../../hooks/useChatWebSocket";
import { MOCK_CURRENT_USER_ID, USE_MOCKS } from "../../mocks";
import { UserRole } from "../../types/user";
import "./MessengerPage.scss";

export const MessengerPage = () => {
  const { user } = useAuth();
  const { connectionVersion, isConnected, sendCommand, subscribe } =
    useChatWebSocket();
  const location = useLocation();
  const draftMentor =
    (location.state as MessengerLocationState | null)?.draftMentor ?? null;
  const isDemoMessenger = USE_MOCKS;
  const currentUserId = isDemoMessenger
    ? MOCK_CURRENT_USER_ID
    : (user?.id ?? 0);
  const isMentor = user?.role === UserRole.MENTOR;
  const isMentee = user?.role === UserRole.MENTEE;

  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");

  const {
    activeChat,
    activeChatId,
    activeChatRef,
    chats,
    chatsError,
    draftChat,
    handleSelectChat,
    historyLoadingChatId,
    incomingMessageAnnouncement,
    isChatsLoading,
    isNewDraftChat,
    reloadActiveHistory,
    reloadChats,
    setActiveChatId,
    unreadDivider,
    updateActiveChat,
  } = useMessengerChats({
    currentUserId,
    isAuthenticated: Boolean(user),
    isDemoMessenger,
    draftMentor,
    isConnected,
    connectionVersion,
    sendCommand,
    subscribe,
  });

  const {
    chatBodyRef,
    composerRef,
    handleChatScroll,
    handleHidePinned,
    handleJumpToPinned,
    hiddenPinnedChatIds,
    highlightedMessageId,
    isScrollbarVisible,
    lastScrollTopRef,
    messageRefs,
    pinnedMessage,
  } = useMessengerView({
    activeChat,
    activeChatId,
    historyLoadingChatId,
    message,
  });

  const { handleSendMessage } = useMessengerMessages({
    currentUserId,
    isDemoMessenger,
    isConnected,
    isMentee,
    isNewDraftChat,
    activeChat,
    draftChat,
    draftMentor,
    message,
    setMessage,
    activeChatRef,
    chatBodyRef,
    lastScrollTopRef,
    updateActiveChat,
    sendCommand,
  });

  const {
    closeOffer,
    handleOfferSubmit,
    handleProposalStatusChange,
    isOfferOpen,
    openOffer,
    updatingProposalMessageId,
  } = useMessengerOffers({
    currentUserId,
    isDemoMessenger,
    activeChat,
    draftChat,
    draftMentor,
    chatBodyRef,
    lastScrollTopRef,
    updateActiveChat,
    reloadChats,
    reloadActiveHistory,
  });

  const hasServerMessages =
    activeChat?.messages.some(
      (chatMessage) => getServerMessageId(chatMessage.id) !== null,
    ) ?? false;
  const canProposeOffer =
    isMentor &&
    (isDemoMessenger
      ? (activeChat?.messages.length ?? 0) > 0
      : Boolean(activeChat?.serverChatId) && hasServerMessages);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredChats = chats.filter(
    (chat) =>
      !normalizedQuery ||
      chat.name.toLowerCase().includes(normalizedQuery) ||
      chat.lastMessage.toLowerCase().includes(normalizedQuery),
  );
  const peerLastReadMessageIndex =
    activeChat?.peerLastReadMessageId != null
      ? activeChat.messages.findIndex(
          (chatMessage) =>
            chatMessage.id === `server-${activeChat.peerLastReadMessageId}`,
        )
      : -1;

  return (
    <section className="messenger">
      <p
        className="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {incomingMessageAnnouncement}
      </p>

      <div className="container">
        <div
          className={`messenger__layout${
            activeChat ? " messenger__layout--chat-open" : ""
          }`}
        >
          <MessengerChatList
            chats={chats}
            filteredChats={filteredChats}
            activeChatId={activeChat?.id ?? ""}
            searchQuery={searchQuery}
            isLoading={isChatsLoading}
            error={chatsError}
            onSearchChange={setSearchQuery}
            onSelect={handleSelectChat}
          />

          {activeChat ? (
            <section className="messenger__chat" aria-label="Переписка">
              <MessengerChatHeader
                chatName={activeChat.name}
                avatarUrl={activeChat.avatarUrl}
                peerId={
                  activeChat.peerId ??
                  (draftChat?.id === activeChat.id
                    ? draftMentor?.id
                    : undefined)
                }
                isMentor={isMentor}
                canProposeOffer={canProposeOffer}
                onBack={() => setActiveChatId("")}
                onOpenOffer={openOffer}
              />

              <div
                ref={chatBodyRef}
                className={`messenger__chat-body${
                  isScrollbarVisible ? " messenger__chat-body--scrolling" : ""
                }`}
                onScroll={(event) =>
                  handleChatScroll(event.currentTarget.scrollTop)
                }
              >
                {activeChat.pinnedMessage &&
                  pinnedMessage &&
                  !hiddenPinnedChatIds.includes(activeChat.id) && (
                    <PinnedMessage
                      text={getMessagePreview(pinnedMessage)}
                      onJump={handleJumpToPinned}
                      onHide={handleHidePinned}
                    />
                  )}

                <div className="messenger__messages">
                  {historyLoadingChatId === activeChat.id ? (
                    <DescriptionElem className="messenger__messages-empty">
                      Загрузка сообщений…
                    </DescriptionElem>
                  ) : activeChat.messages.length > 0 ? (
                    activeChat.messages.map((chatMessage, index) => {
                      const isOwn = chatMessage.senderId === currentUserId;
                      const deliveryStatus = isOwn
                        ? (chatMessage.deliveryStatus ??
                          (peerLastReadMessageIndex >= index ? "read" : "sent"))
                        : undefined;

                      return (
                        <Fragment key={chatMessage.id}>
                          {unreadDivider?.chatId === activeChat.id &&
                            unreadDivider.messageId === chatMessage.id && (
                              <div
                                className="messenger__unread-divider"
                                role="separator"
                                aria-label="Непрочитанные сообщения"
                              >
                                <span>Непрочитанные сообщения</span>
                              </div>
                            )}

                          <MessengerMessageItem
                            message={chatMessage}
                            chatName={activeChat.name}
                            chatId={activeChat.serverChatId}
                            chatAvatarUrl={activeChat.avatarUrl}
                            isOwn={isOwn}
                            isPinned={
                              activeChat.pinnedMessage === chatMessage.id
                            }
                            isHighlighted={
                              highlightedMessageId === chatMessage.id
                            }
                            isProposalUpdating={
                              updatingProposalMessageId === chatMessage.id
                            }
                            deliveryStatus={deliveryStatus}
                            refCallback={(element) => {
                              messageRefs.current[chatMessage.id] = element;
                            }}
                            onProposalStatusChange={handleProposalStatusChange}
                          />
                        </Fragment>
                      );
                    })
                  ) : (
                    <DescriptionElem className="messenger__messages-empty">
                      Сообщений пока нет. Напишите первое сообщение.
                    </DescriptionElem>
                  )}
                </div>
              </div>

              <ChatMessageComposer
                textareaRef={composerRef}
                value={message}
                onChange={setMessage}
                onSubmit={handleSendMessage}
              />
            </section>
          ) : (
            <div className="messenger__chat messenger__chat--empty">
              {chats.length > 0 && (
                <DescriptionElem className="messenger__chat-placeholder">
                  Выберите, кому хотели бы написать
                </DescriptionElem>
              )}
            </div>
          )}
        </div>
      </div>

      {isOfferOpen && activeChat && (
        <ConsultationOfferModal
          chatName={activeChat.name}
          onClose={closeOffer}
          onSubmit={handleOfferSubmit}
        />
      )}
    </section>
  );
};
