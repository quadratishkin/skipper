import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  addMentorApplicationAttachments,
  removeMentorApplicationAttachments,
  type MentorApplicationAttachment,
} from "../../../api/mentorApplications";
import {
  isAllowedAttachmentFile,
  MAX_ATTACHMENT_FILES,
  MAX_ATTACHMENT_FILE_SIZE,
  MAX_ATTACHMENT_FILE_SIZE_MB,
} from "../../../utils/attachments";

export type MentorApplicationAttachments = ReturnType<
  typeof useMentorApplicationAttachments
>;

type UseMentorApplicationAttachmentsArgs = {
  applicationIdNumber: number;
  isValidApplicationId: boolean;
};

export const useMentorApplicationAttachments = ({
  applicationIdNumber,
  isValidApplicationId,
}: UseMentorApplicationAttachmentsArgs) => {
  const [existingAttachments, setExistingAttachments] = useState<
    MentorApplicationAttachment[]
  >([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<number[]>(
    [],
  );
  const [isSavingAttachments, setIsSavingAttachments] = useState(false);
  const saveInFlightRef = useRef(false);

  const resetAttachments = (attachments: MentorApplicationAttachment[]) => {
    setExistingAttachments(attachments);
    setNewFiles([]);
    setRemovedAttachmentIds([]);
  };

  const handleFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    event.target.value = "";

    if (selectedFiles.length === 0) return;

    const activeAttachmentsCount =
      existingAttachments.filter(
        (attachment) => !removedAttachmentIds.includes(attachment.id),
      ).length + newFiles.length;
    const availableSlots = MAX_ATTACHMENT_FILES - activeAttachmentsCount;

    if (availableSlots <= 0) {
      toast.error(`Можно прикрепить не более ${MAX_ATTACHMENT_FILES} файлов.`);
      return;
    }

    const acceptedFiles: File[] = [];

    for (const selectedFile of selectedFiles) {
      if (!isAllowedAttachmentFile(selectedFile)) {
        toast.error(`Формат файла «${selectedFile.name}» не поддерживается.`);
        continue;
      }

      if (selectedFile.size > MAX_ATTACHMENT_FILE_SIZE) {
        toast.error(
          `Файл «${selectedFile.name}» больше ${MAX_ATTACHMENT_FILE_SIZE_MB} МБ.`,
        );
        continue;
      }

      if (acceptedFiles.length >= availableSlots) {
        toast.error(
          `Можно прикрепить не более ${MAX_ATTACHMENT_FILES} файлов.`,
        );
        break;
      }

      acceptedFiles.push(selectedFile);
    }

    if (acceptedFiles.length > 0) {
      setNewFiles((prev) => [...prev, ...acceptedFiles]);
    }
  };

  const handleRemoveNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, fileIndex) => fileIndex !== index));
  };

  const handleRemoveExistingAttachment = (attachmentId: number) => {
    setRemovedAttachmentIds((prev) =>
      prev.includes(attachmentId) ? prev : [...prev, attachmentId],
    );
  };

  const handleRestoreExistingAttachment = (attachmentId: number) => {
    setRemovedAttachmentIds((prev) => prev.filter((id) => id !== attachmentId));
  };

  const applyChanges = async (): Promise<MentorApplicationAttachment[]> => {
    let updatedAttachments = existingAttachments;

    if (removedAttachmentIds.length > 0) {
      const updated = await removeMentorApplicationAttachments(
        applicationIdNumber,
        removedAttachmentIds,
      );

      updatedAttachments = updated.attachments;
    }

    if (newFiles.length > 0) {
      const updated = await addMentorApplicationAttachments(
        applicationIdNumber,
        newFiles,
      );

      updatedAttachments = updated.attachments;
    }

    setExistingAttachments(updatedAttachments);
    setNewFiles([]);
    setRemovedAttachmentIds([]);

    return updatedAttachments;
  };

  const saveAttachments = async (): Promise<boolean> => {
    if (saveInFlightRef.current) return false;

    if (!isValidApplicationId) {
      toast.error("Некорректный ID заявки");
      return false;
    }

    if (newFiles.length === 0 && removedAttachmentIds.length === 0) {
      toast.info("Изменений нет");
      return false;
    }

    saveInFlightRef.current = true;
    setIsSavingAttachments(true);

    try {
      await applyChanges();
      toast.success("Вложения обновлены");
      return true;
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Не удалось обновить вложения заявки"),
      );
      return false;
    } finally {
      saveInFlightRef.current = false;
      setIsSavingAttachments(false);
    }
  };

  return {
    existingAttachments,
    newFiles,
    removedAttachmentIds,
    isSavingAttachments,
    handleFilesSelected,
    handleRemoveNewFile,
    handleRemoveExistingAttachment,
    handleRestoreExistingAttachment,
    resetAttachments,
    applyChanges,
    saveAttachments,
  };
};
