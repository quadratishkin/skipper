import { RiCalendarLine, RiFileList3Line } from "react-icons/ri";

import type { ConsultationOfferStatus } from "../../api/consultationOffers";
import type { ConsultationStatus } from "../../api/consultations";
import type { SidebarMenuItem } from "../../components/navigation/SidebarMenu/types";

export const OFFER_STATUS_LABELS: Record<ConsultationOfferStatus, string> = {
  pending: "Ожидает ответа",
  accepted: "Принято",
  rejected: "Отклонено",
};

export const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, string> = {
  active: "Активна",
  disputed: "Оспорена",
  completed: "Выполнена",
  cancelled: "Отменена",
};

export type OfferTab = "sent" | "received";
export type ConsultationTab = "provided" | "received";
export type PageSection = "offers" | "consultations";
export type OfferStatusFilter = "all" | "pending" | "rejected";
export type ConsultationStatusFilter = "all" | ConsultationStatus;

export const MENU_ITEMS: SidebarMenuItem<PageSection>[] = [
  {
    id: "consultations",
    label: "Консультации",
    icon: RiCalendarLine,
  },
  {
    id: "offers",
    label: "Предложения",
    icon: RiFileList3Line,
  },
];
