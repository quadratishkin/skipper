import type { MessengerChat } from "../pages/MessengerPage/types";

const PINNED_GO_TEXT =
  "Консультация по Go: 17 ноября, 19:00, 60 минут. Разберём горутины, каналы, контекст и типовые задачи с собеседований. Подготовьте, пожалуйста, вопросы и примеры кода — обсудим их на встрече. Если нужно, перенесём время, но лучше подтвердить слот заранее.";

export const MESSENGER_CHATS: MessengerChat[] = [
  {
    id: "chat-1",
    name: "Анна Смирнова",
    lastMessage: "Спасибо, договорились на пятницу.",
    pinnedMessage: "chat-1-message-7",
    messages: [
      {
        id: "chat-1-message-1",
        senderId: 2,
        recipientId: 1,
        text: "Здравствуйте! Хочу разобраться с подготовкой к собеседованию на позицию продуктового аналитика.",
        time: "10:12",
      },
      {
        id: "chat-1-message-2",
        senderId: 1,
        recipientId: 2,
        text: "Привет! Да, помогу со структурой ответов и разберём ваши кейсы. Расскажите, на каком этапе сейчас находитесь?",
        time: "10:18",
      },
      {
        id: "chat-1-message-3",
        senderId: 2,
        recipientId: 1,
        text: "Прошла первый этап, дальше будет кейс с метриками и продуктовым мышлением.",
        time: "10:21",
      },
      {
        id: "chat-1-message-4",
        senderId: 1,
        recipientId: 2,
        text: "Отлично. Предлагаю созвон на 45 минут: разберём типовые кейсы и составим план подготовки.",
        time: "10:24",
      },
      {
        id: "chat-1-message-5",
        senderId: 2,
        recipientId: 1,
        text: "Давайте. Ещё хочу разобрать, как отвечать на вопросы про приоритизацию.",
        time: "10:26",
      },
      {
        id: "chat-1-message-6",
        senderId: 1,
        recipientId: 2,
        text: "Добавим это в план. Пришлите, пожалуйста, описание вакансии, чтобы я подобрал примеры под неё.",
        time: "10:28",
      },
      {
        id: "chat-1-message-7",
        senderId: 1,
        recipientId: 2,
        text: PINNED_GO_TEXT,
        time: "10:32",
      },
      {
        id: "chat-1-message-8",
        senderId: 2,
        recipientId: 1,
        text: "Спасибо, посмотрю описание и вернусь с вопросами.",
        time: "10:35",
      },
      {
        id: "chat-1-message-9",
        senderId: 1,
        recipientId: 2,
        text: "Договорились. Тогда встречаемся в пятницу и разбираем план подготовки.",
        time: "10:38",
      },
      {
        id: "chat-1-message-10",
        senderId: 2,
        recipientId: 1,
        text: "Спасибо, договорились на пятницу.",
        time: "10:40",
      },
    ],
  },
  {
    id: "chat-2",
    name: "Михаил Орлов",
    lastMessage: "Можно перенести консультацию на час позже?",
    pinnedMessage: "chat-2-message-3",
    messages: [
      {
        id: "chat-2-message-1",
        senderId: 3,
        recipientId: 1,
        text: "Добрый день! Подскажите, разбираете ли вы задачи по конкурентности в Go?",
        time: "Вчера",
      },
      {
        id: "chat-2-message-2",
        senderId: 1,
        recipientId: 3,
        text: "Да, можем разобрать горутины, каналы и контекст на практических примерах.",
        time: "Вчера",
      },
      {
        id: "chat-2-message-3",
        senderId: 3,
        recipientId: 1,
        text: "Можно перенести консультацию на час позже?",
        time: "09:40",
      },
    ],
  },
  {
    id: "chat-3",
    name: "Екатерина Волкова",
    lastMessage: "Посмотрела ваш профиль, всё подходит!",
    messages: [
      {
        id: "chat-3-message-1",
        senderId: 4,
        recipientId: 1,
        text: "Посмотрела ваш профиль, всё подходит!",
        time: "Пн",
      },
    ],
  },
];
