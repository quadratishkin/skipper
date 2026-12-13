import type { MentorApplicationAttachment } from "./types";
import { downloadFileAttachment } from "../files";

export const downloadMentorApplicationAttachment = (
  attachment: MentorApplicationAttachment,
): Promise<void> => downloadFileAttachment(attachment);
