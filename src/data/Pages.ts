import { ROUTES } from "../constants/routes";

interface NavItem {
  page: Pages;
  to: string;
  label: string;
}

export enum Pages {
  MAIN,
  CATALOG,
  MESSENGER,
  AUTH,
  REQUEST_LIST,
  REQUEST,
  PROFILE,
}

export const NAV_ITEMS: NavItem[] = [
  { page: Pages.CATALOG, to: ROUTES.catalog, label: "Каталог" },
  { page: Pages.MESSENGER, to: ROUTES.messenger, label: "Чаты" },
  { page: Pages.PROFILE, to: ROUTES.profile, label: "Профиль" },
  { page: Pages.REQUEST_LIST, to: ROUTES.requestList, label: "Заявки" },
  { page: Pages.AUTH, to: ROUTES.auth, label: "Авторизация" },
];
