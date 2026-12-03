import { ApiError } from "../ApiError";
import { getAccessToken } from "../token";
import type { MentorApplicationAttachment } from "./types";

export const downloadMentorApplicationAttachment = async (
  attachment: MentorApplicationAttachment,
): Promise<void> => {
  const createDownloadLink = (url: string) => {
    const link = document.createElement("a");

    link.href = url;
    link.download = attachment.filename;
    document.body.append(link);
    link.click();
    link.remove();
  };

  if (attachment.download_url.startsWith("data:")) {
    createDownloadLink(attachment.download_url);
    return;
  }

  const token = getAccessToken();
  const response = await fetch(attachment.download_url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    credentials: "include",
  });

  if (!response.ok) {
    throw new ApiError(
      "attachment_download_failed",
      "Не удалось скачать документ.",
    );
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  createDownloadLink(objectUrl);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};
