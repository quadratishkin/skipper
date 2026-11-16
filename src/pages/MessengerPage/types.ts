export type ChatMessage = {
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
  messages: ChatMessage[];
};

export type ConsultationOfferDraft = {
  title: string;
  description: string;
  startsAt: string;
  durationMinutes: string;
};
