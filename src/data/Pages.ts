import { ROUTES } from "../constants/routes";

type NavItem = {
  page: Pages;
  to: string;
  label: string;
};

export enum Pages {
  MAIN,
  CATALOG,
  MESSENGER,
  AUTH,
  REQUEST_LIST,
  REQUEST,
  PROFILE,
  CONSULTATION_OFFERS,
}

export const NAV_ITEMS: NavItem[] = [
  { page: Pages.CATALOG, to: ROUTES.catalog, label: "Каталог" },
  { page: Pages.MESSENGER, to: ROUTES.messenger, label: "Чаты" },
  {
    page: Pages.CONSULTATION_OFFERS,
    to: ROUTES.consultationOffers,
    label: "Консультации",
  },
  { page: Pages.REQUEST_LIST, to: ROUTES.requestList, label: "Заявки" },
];
