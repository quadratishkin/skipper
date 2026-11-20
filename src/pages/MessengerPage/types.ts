export type MessengerOfferStatus =
  "pending" | "accepted" | "rejected" | "withdrawn";

export type MessengerOffer = {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  durationMinutes: number;
  price: number;
  isMultiSession: boolean;
  sessionsCount: number;
  status: MessengerOfferStatus;
  createdAt: string;
};

export type MessengerMessageDeliveryStatus = "sending" | "sent" | "read";

type MessengerMessageBase = {
  id: string;
  senderId: number;
  recipientId: number;
  time: string;
  createdAt?: string;
  clientMessageId?: string;
  deliveryStatus?: MessengerMessageDeliveryStatus;
};

export type MessengerTextMessage = MessengerMessageBase & {
  type: "text";
  text: string;
};

export type MessengerProposalMessage = MessengerMessageBase & {
  type: "consultation_proposal";
  offer: MessengerOffer;
};

export type MessengerMessage = MessengerTextMessage | MessengerProposalMessage;

export type MessengerChat = {
  id: string;
  serverChatId?: number;
  peerId?: number;
  name: string;
  lastMessage: string;
  pinnedMessage?: string;
  messages: MessengerMessage[];
  messagesLoaded?: boolean;
  peerLastReadMessageId?: number;
  selfLastReadMessageId?: number;
};

export type MessengerDraftMentor = {
  id: number;
  name: string;
};

export type MessengerLocationState = {
  draftMentor?: MessengerDraftMentor;
};

export type ConsultationOfferDraft = {
  title: string;
  description: string;
  startsAt: string;
  durationMinutes: string;
  price: string;
  isMultiSession: boolean;
  sessionsCount: string;
};
