import { useState, type RefObject } from "react";
import { toast } from "sonner";

import { mapConsultationOffer } from "./mappers";
import type {
  ConsultationOfferDraft,
  MessengerChat,
  MessengerDraftMentor,
  MessengerOfferStatus,
  MessengerProposalMessage,
} from "./types";
import {
  getChatPartnerId,
  getMessagePreview,
  scrollChatToBottom,
} from "./utils";
import { trackGoal } from "../../analytics/metrika";
import {
  acceptConsultationOffer,
  createConsultationOffer,
  getConsultationOfferActionErrorMessage,
  getCreateConsultationOfferErrorMessage,
  rejectConsultationOffer,
} from "../../api/consultationOffers";
import {
  OFFER_DURATION_MAX_MINUTES,
  PRICE_MAX_KOPECKS,
  SESSIONS_MAX_COUNT,
} from "../../constants/values";
import { formatTime } from "../../utils/formatters";
import { logBackgroundError } from "../../utils/logBackgroundError";

type UseMessengerOffersArgs = {
  currentUserId: number;
  isDemoMessenger: boolean;
  activeChat: MessengerChat | null;
  draftChat: MessengerChat | null;
  draftMentor: MessengerDraftMentor | null;
  chatBodyRef: RefObject<HTMLDivElement | null>;
  lastScrollTopRef: RefObject<number>;
  updateActiveChat: (
    updater: (chat: MessengerChat) => MessengerChat,
    moveToTop?: boolean,
  ) => void;
  reloadChats: () => Promise<void>;
  reloadActiveHistory: (serverChatId: number) => Promise<void>;
};

export const useMessengerOffers = ({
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
}: UseMessengerOffersArgs) => {
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [updatingProposalMessageId, setUpdatingProposalMessageId] = useState<
    string | null
  >(null);

  const handleOfferSubmit = async (
    draft: ConsultationOfferDraft,
  ): Promise<boolean> => {
    if (!activeChat) return false;

    const isDraftChat = draftChat?.id === activeChat.id;
    const recipientId = isDraftChat
      ? (draftMentor?.id ?? null)
      : getChatPartnerId(activeChat, currentUserId);

    if (recipientId === null) {
      toast.error("Не удалось определить получателя предложения.");
      return false;
    }

    const isGoal = draft.consultationType === "goal";
    const isSeries = draft.consultationType === "series";
    const hasStart = draft.startsAt.trim().length > 0;
    const startTimestamp = hasStart ? new Date(draft.startsAt).getTime() : null;
    const startsAt =
      startTimestamp !== null && Number.isFinite(startTimestamp)
        ? new Date(startTimestamp).toISOString()
        : null;
    const hasDuration = draft.durationMinutes.trim().length > 0;
    const durationMinutes = hasDuration ? Number(draft.durationMinutes) : null;
    const sessionsCount = Number(draft.sessionsCount);
    const hasPrice = draft.price.trim().length > 0;
    const parsedPrice = hasPrice ? Number(draft.price.replace(",", ".")) : null;
    const priceKopecks =
      parsedPrice !== null && Number.isFinite(parsedPrice)
        ? Math.round(parsedPrice * 100)
        : null;

    if (
      (hasStart &&
        (startTimestamp === null ||
          !Number.isFinite(startTimestamp) ||
          startTimestamp <= Date.now())) ||
      (durationMinutes !== null &&
        (!Number.isInteger(durationMinutes) ||
          durationMinutes < 1 ||
          durationMinutes > OFFER_DURATION_MAX_MINUTES)) ||
      (isSeries &&
        (!Number.isInteger(sessionsCount) ||
          sessionsCount < 2 ||
          sessionsCount > SESSIONS_MAX_COUNT)) ||
      (hasPrice &&
        (parsedPrice === null ||
          !Number.isFinite(parsedPrice) ||
          parsedPrice < 0 ||
          priceKopecks === null ||
          priceKopecks > PRICE_MAX_KOPECKS))
    ) {
      toast.error(
        "Проверьте дату, длительность, число встреч и стоимость консультации.",
      );
      return false;
    }

    const offerDurationMinutes = isGoal ? null : durationMinutes;

    const appendLocalProposal = (offer: MessengerProposalMessage["offer"]) => {
      const proposalMessage: MessengerProposalMessage = {
        id: `proposal-message-${Date.now()}`,
        senderId: currentUserId,
        recipientId,
        type: "consultation_proposal",
        time: formatTime(new Date()),
        createdAt: new Date().toISOString(),
        offer,
      };
      const lastMessage = getMessagePreview(proposalMessage);

      updateActiveChat(
        (chat) => ({
          ...chat,
          lastMessage,
          messages: [...chat.messages, proposalMessage],
        }),
        true,
      );
      scrollChatToBottom(chatBodyRef, lastScrollTopRef);
    };

    const offerPayload = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      consultation_type: draft.consultationType,
      ...(startsAt ? { starts_at: startsAt } : {}),
      ...(offerDurationMinutes !== null
        ? { duration_minutes: offerDurationMinutes }
        : {}),
      ...(isSeries ? { sessions_count: sessionsCount } : {}),
      // API принимает стоимость в копейках, как price_amount услуг.
      ...(priceKopecks !== null ? { price: priceKopecks } : {}),
    };

    if (isDemoMessenger) {
      try {
        const createdOffer = await createConsultationOffer({
          chat_id: activeChat.serverChatId ?? 0,
          ...offerPayload,
        });

        appendLocalProposal(mapConsultationOffer(createdOffer));
        trackGoal("offer_sent", {
          offer_id: createdOffer.id,
          role: "mentor",
          format: draft.consultationType,
        });
        toast.success("Предложение отправлено (демо-режим)");
        return true;
      } catch (error) {
        toast.error(getCreateConsultationOfferErrorMessage(error));
        return false;
      }
    }

    const serverChatId = activeChat.serverChatId;

    if (!serverChatId) {
      toast.error("Чат ещё не создан на сервере.");
      return false;
    }

    try {
      const createdOffer = await createConsultationOffer({
        chat_id: serverChatId,
        ...offerPayload,
      });

      trackGoal("offer_sent", {
        offer_id: createdOffer.id,
        role: "mentor",
        format: draft.consultationType,
      });
    } catch (error) {
      toast.error(getCreateConsultationOfferErrorMessage(error));
      return false;
    }

    try {
      await reloadActiveHistory(serverChatId);
    } catch {
      // Предложение уже создано; если история не обновилась, её можно перечитать позже.
    }

    void reloadChats().catch((error: unknown) => {
      logBackgroundError("Не удалось обновить список чатов", error);
    });
    toast.success("Предложение отправлено");
    return true;
  };

  const handleProposalStatusChange = async (
    messageId: string,
    status: MessengerOfferStatus,
  ) => {
    if (!activeChat || updatingProposalMessageId !== null) return;

    const proposalMessage = activeChat.messages.find(
      (chatMessage) => chatMessage.id === messageId,
    );

    if (proposalMessage?.type !== "consultation_proposal") return;

    const offerId = Number(proposalMessage.offer.id);

    const setLocalStatus = (nextStatus: MessengerOfferStatus) => {
      updateActiveChat((chat) => ({
        ...chat,
        messages: chat.messages.map((chatMessage) =>
          chatMessage.id === messageId &&
          chatMessage.type === "consultation_proposal"
            ? {
                ...chatMessage,
                offer: { ...chatMessage.offer, status: nextStatus },
              }
            : chatMessage,
        ),
      }));
    };

    const getStatusToast = (nextStatus: MessengerOfferStatus) =>
      nextStatus === "accepted"
        ? "Предложение принято"
        : "Предложение отклонено";

    const trackAcceptedOffer = () => {
      if (status !== "accepted") return;

      trackGoal("offer_accepted", {
        offer_id: offerId,
        role: "mentee",
        format: proposalMessage.offer.consultationType,
      });
    };

    if (isDemoMessenger) {
      if (Number.isInteger(offerId) && offerId > 0) {
        try {
          if (status === "accepted") {
            await acceptConsultationOffer(offerId);
          } else {
            await rejectConsultationOffer(offerId);
          }
        } catch (error) {
          toast.error(getConsultationOfferActionErrorMessage(error));
          return;
        }
      }

      setLocalStatus(status);
      trackAcceptedOffer();
      toast.success(getStatusToast(status));
      return;
    }

    if (!activeChat.serverChatId) {
      setLocalStatus(status);
      trackAcceptedOffer();
      toast.success(getStatusToast(status));
      return;
    }

    if (!Number.isInteger(offerId) || offerId <= 0) {
      toast.error("Некорректный идентификатор предложения.");
      return;
    }

    setUpdatingProposalMessageId(messageId);

    try {
      const updatedOffer =
        status === "accepted"
          ? await acceptConsultationOffer(offerId)
          : await rejectConsultationOffer(offerId);

      updateActiveChat((chat) => ({
        ...chat,
        messages: chat.messages.map((chatMessage) =>
          chatMessage.id === messageId &&
          chatMessage.type === "consultation_proposal"
            ? { ...chatMessage, offer: mapConsultationOffer(updatedOffer) }
            : chatMessage,
        ),
      }));
      trackAcceptedOffer();
      toast.success(getStatusToast(status));
    } catch (error) {
      toast.error(getConsultationOfferActionErrorMessage(error));
    } finally {
      setUpdatingProposalMessageId(null);
    }
  };

  return {
    closeOffer: () => setIsOfferOpen(false),
    handleOfferSubmit,
    handleProposalStatusChange,
    isOfferOpen,
    openOffer: () => setIsOfferOpen(true),
    updatingProposalMessageId,
  };
};
