import {
  RiBriefcaseLine,
  RiComputerLine,
  RiFileList3Line,
  RiFileTextLine,
  RiUser3Line,
  RiUserSettingsLine,
  RiUserStarLine,
} from "react-icons/ri";

import type { ProfileField } from "./types";
import type { ProfileMentorRequestStatus } from "../../mocks/profileData";

export const PROFILE_TABS = [
  {
    id: "overview",
    label: "Моя страница",
    icon: RiUser3Line,
  },
  {
    id: "requests",
    label: "Мои заявки",
    icon: RiFileList3Line,
  },
  {
    id: "mentorship",
    label: "Менторство",
    icon: RiUserStarLine,
  },
  {
    id: "account",
    label: "Аккаунт",
    icon: RiUserSettingsLine,
  },
  {
    id: "sessions",
    label: "Устройства и сеансы",
    icon: RiComputerLine,
  },
] as const;

export const ACCOUNT_TABS = [
  {
    id: "personal",
    label: "Личные данные",
    icon: RiUser3Line,
  },
  {
    id: "profile",
    label: "Публичный профиль",
    icon: RiFileTextLine,
  },
  {
    id: "services",
    label: "Услуги",
    icon: RiBriefcaseLine,
  },
] as const;

export const PROFILE_FIELDS: ProfileField[] = [
  {
    name: "name",
    label: "Имя",
    type: "text",
    placeholder: "Иван",
    autoComplete: "given-name",
  },
  {
    name: "surname",
    label: "Фамилия",
    type: "text",
    placeholder: "Иванов",
    autoComplete: "family-name",
  },
  {
    name: "date",
    label: "Дата рождения",
    type: "date",
    placeholder: "",
    autoComplete: "bday",
    readOnly: true,
  },
  {
    name: "phone",
    label: "Телефон",
    type: "tel",
    placeholder: "+79991234567",
    autoComplete: "tel",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "ivan@example.com",
    autoComplete: "email",
    wide: true,
    readOnly: true,
  },
];

export const MENTOR_REQUEST_STATUS_LABELS: Record<
  ProfileMentorRequestStatus,
  string
> = {
  new: "Новая",
  pending: "На рассмотрении",
  approved: "Принято",
  rejected: "Отклонено",
};
