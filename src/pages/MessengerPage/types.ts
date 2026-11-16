export type MessengerMessage = {
  id: string;
  senderId: number;
  recipientId: number;
  text: string;
  time: string;
};

export type MessengerChat = {
  id: string;
  name: string;
  lastMessage: string;
  pinnedMessage?: string;
  messages: MessengerMessage[];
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
