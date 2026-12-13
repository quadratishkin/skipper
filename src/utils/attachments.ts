export const MAX_ATTACHMENT_FILES = 5;
export const MAX_ATTACHMENT_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_ATTACHMENT_FILE_SIZE_MB =
  MAX_ATTACHMENT_FILE_SIZE / (1024 * 1024);

const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

export const ATTACHMENT_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.gif,.webp,.avif,.heic,.heif";

export const isAllowedAttachmentFile = (file: File): boolean =>
  ALLOWED_ATTACHMENT_TYPES.has(file.type) ||
  /\.(jpe?g|png|gif|webp|avif|heic|heif|pdf)$/i.test(file.name);
