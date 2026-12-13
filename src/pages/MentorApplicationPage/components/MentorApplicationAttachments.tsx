import { useRef } from "react";
import { RiAttachmentLine } from "react-icons/ri";

import { FileChip } from "../../../components/ui/FileChip/FileChip";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENT_FILES,
  MAX_ATTACHMENT_FILE_SIZE_MB,
} from "../../../utils/attachments";
import type { MentorApplicationForm } from "../useMentorApplicationForm";

type MentorApplicationAttachmentsProps = {
  form: MentorApplicationForm;
};

export const MentorApplicationAttachments = ({
  form,
}: MentorApplicationAttachmentsProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeExistingAttachments = form.existingAttachments.filter(
    (attachment) => !form.removedAttachmentIds.includes(attachment.id),
  );
  const removedAttachments = form.existingAttachments.filter((attachment) =>
    form.removedAttachmentIds.includes(attachment.id),
  );

  return (
    <div className="mentor-application__field">
      <input
        ref={fileInputRef}
        id="mentor-files"
        type="file"
        multiple
        className="visually-hidden"
        accept={ATTACHMENT_ACCEPT}
        onChange={form.handleFilesSelected}
      />

      <div className="mentor-application__file">
        <label
          htmlFor="mentor-files"
          className="mentor-application__file-label"
        >
          <RiAttachmentLine size={18} aria-hidden="true" />
          Прикрепить файлы
        </label>

        {activeExistingAttachments.map((attachment) => (
          <FileChip
            key={attachment.id}
            filename={attachment.filename}
            onRemove={() => form.handleRemoveExistingAttachment(attachment.id)}
            removeLabel={`Удалить файл ${attachment.filename}`}
          />
        ))}

        {form.newFiles.map((file, index) => (
          <FileChip
            key={`${file.name}-${index}`}
            filename={file.name}
            onRemove={() => form.handleRemoveNewFile(index)}
            removeLabel={`Убрать файл ${file.name}`}
          />
        ))}
      </div>

      {removedAttachments.length > 0 && (
        <div className="mentor-application__removed-files">
          {removedAttachments.map((attachment) => (
            <button
              type="button"
              className="mentor-application__restore-file"
              key={attachment.id}
              onClick={() =>
                form.handleRestoreExistingAttachment(attachment.id)
              }
            >
              Вернуть {attachment.filename}
            </button>
          ))}
        </div>
      )}

      <DescriptionElem className="mentor-application__hint">
        Можно прикрепить до {MAX_ATTACHMENT_FILES} файлов: JPEG, PNG, GIF, WebP,
        AVIF, HEIC или PDF, до {MAX_ATTACHMENT_FILE_SIZE_MB} МБ каждый.
      </DescriptionElem>
    </div>
  );
};
