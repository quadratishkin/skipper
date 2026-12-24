import type { DisputeDecision } from "../api/moderation";

export const DISPUTE_DECISION_LABELS: Record<DisputeDecision, string> = {
  upheld: "Спор удовлетворён",
  rejected: "В споре отказано",
};
