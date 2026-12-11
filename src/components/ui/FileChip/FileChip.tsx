import { RiCloseLine } from "react-icons/ri";

import "./FileChip.scss";

type FileChipProps = {
  filename: string;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
};

export const FileChip = ({
  filename,
  onRemove,
  removeLabel = `Убрать файл ${filename}`,
  className,
}: FileChipProps) => (
  <span
    className={`file-chip${className ? ` ${className}` : ""}`}
    title={filename}
  >
    <span className="file-chip__name">{filename}</span>

    {onRemove && (
      <button
        type="button"
        className="file-chip__remove"
        onClick={onRemove}
        aria-label={removeLabel}
      >
        <RiCloseLine size={14} aria-hidden="true" />
      </button>
    )}
  </span>
);
