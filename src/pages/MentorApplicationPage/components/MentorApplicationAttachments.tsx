import { useRef } from "react";
import { RiAttachmentLine, RiCloseLine } from "react-icons/ri";

import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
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
        accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.avif,.heic,.heif"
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
          <span className="mentor-application__file-name" key={attachment.id}>
            <span className="mentor-application__file-title">
              {attachment.filename}
            </span>
            <button
              type="button"
              className="mentor-application__file-remove"
              onClick={() => form.handleRemoveExistingAttachment(attachment.id)}
              aria-label={`Удалить файл ${attachment.filename}`}
            >
              <RiCloseLine size={14} aria-hidden="true" />
            </button>
          </span>
        ))}

        {form.newFiles.map((file, index) => (
          <span
            className="mentor-application__file-name"
            key={`${file.name}-${index}`}
          >
            <span className="mentor-application__file-title">{file.name}</span>
            <button
              type="button"
              className="mentor-application__file-remove"
              onClick={() => form.handleRemoveNewFile(index)}
              aria-label={`Убрать файл ${file.name}`}
            >
              <RiCloseLine size={14} aria-hidden="true" />
            </button>
          </span>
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
        Можно прикрепить до 5 файлов: JPEG, PNG, GIF, WebP, AVIF, HEIC или PDF,
        до 5 МБ каждый.
      </DescriptionElem>
    </div>
  );
};
