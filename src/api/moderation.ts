import { authFetch } from "./auth";
import { validateResponse } from "./validateResponse";
import { USE_MOCKS } from "../mocks/config";

export type ModerationTargetType = "profile" | "review";
export type ModerationVisibility = "hidden" | "published";

export type UpdateAdminModerationRequest = {
  visibility: ModerationVisibility;
  reason?: string;
};

export const updateAdminModeration = async (
  targetType: ModerationTargetType,
  targetId: number,
  payload: UpdateAdminModerationRequest,
): Promise<void> => {
  if (USE_MOCKS) return;

  const response = await authFetch(
    `/admin/moderation/${targetType}/${targetId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  await validateResponse(response);
};
