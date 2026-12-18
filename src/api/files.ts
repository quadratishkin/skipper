import { ApiError } from "./ApiError";
import { authFetch } from "./auth";
import { parseJsonResponse } from "./parseJsonResponse";

export type DownloadableAttachment = {
  id: number;
  filename: string;
  download_url?: string;
};

export type FileDownloadResponse = {
  download_url: string;
  expires_at: string | null;
};

export const isFileDownloadResponse = (
  value: unknown,
): value is FileDownloadResponse => {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Partial<FileDownloadResponse>;

  return (
    typeof data.download_url === "string" &&
    (data.expires_at === null || typeof data.expires_at === "string")
  );
};

const createDownloadLink = (url: string, filename: string) => {
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
};

const downloadBlob = async (url: string, filename: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new ApiError(
      "attachment_download_failed",
      "Не удалось скачать документ.",
    );
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  createDownloadLink(objectUrl, filename);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};

export const downloadFileAttachment = async (
  attachment: DownloadableAttachment,
): Promise<void> => {
  if (attachment.download_url) {
    if (attachment.download_url.startsWith("data:")) {
      createDownloadLink(attachment.download_url, attachment.filename);
      return;
    }

    await downloadBlob(attachment.download_url, attachment.filename);
    return;
  }

  const response = await authFetch(`/files/${attachment.id}/download-url`, {
    method: "GET",
    cache: "no-store",
  });
  const data = await parseJsonResponse(response, isFileDownloadResponse);

  await downloadBlob(data.download_url, attachment.filename);
};
