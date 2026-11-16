import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { INVALID_RESPONSE_MESSAGE } from "./consts";
import { validateResponse } from "./validateResponse";
import { USE_MOCKS } from "../mocks/config";
import { getMockConsultationOffers } from "../mocks/consultationOffers";

export type ConsultationOfferStatus = "pending" | "accepted" | "rejected";

export type ConsultationOffer = {
  id: number;
  chat_id: number;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
  mentor_id: number;
  mentee_id: number;
  status: ConsultationOfferStatus;
  created_at: string;
  decided_at: string | null;
};

type ConsultationOffersResponse = {
  items: ConsultationOffer[];
};

const isConsultationOfferStatus = (
  value: unknown,
): value is ConsultationOfferStatus =>
  value === "pending" || value === "accepted" || value === "rejected";

export const isConsultationOffer = (
  value: unknown,
): value is ConsultationOffer => {
  if (typeof value !== "object" || value === null) return false;

  const offer = value as Partial<ConsultationOffer>;

  return (
    typeof offer.id === "number" &&
    typeof offer.chat_id === "number" &&
    typeof offer.title === "string" &&
    typeof offer.description === "string" &&
    typeof offer.starts_at === "string" &&
    typeof offer.duration_minutes === "number" &&
    typeof offer.mentor_id === "number" &&
    typeof offer.mentee_id === "number" &&
    isConsultationOfferStatus(offer.status) &&
    typeof offer.created_at === "string" &&
    (offer.decided_at === null || typeof offer.decided_at === "string")
  );
};

const isConsultationOffersResponse = (
  value: unknown,
): value is ConsultationOffersResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<ConsultationOffersResponse>;

  return Array.isArray(data.items) && data.items.every(isConsultationOffer);
};

export const getConsultationOffers = async (): Promise<ConsultationOffer[]> => {
  if (USE_MOCKS) return getMockConsultationOffers();

  const response = await authFetch("/consultation-offers", { method: "GET" });

  await validateResponse(response);

  const data: unknown = await response.json();

  if (!isConsultationOffersResponse(data)) {
    throw new ApiError("invalid_response", INVALID_RESPONSE_MESSAGE);
  }

  return data.items;
};
