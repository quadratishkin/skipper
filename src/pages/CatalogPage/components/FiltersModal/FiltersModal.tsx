import { useRef } from "react";
import { RiCloseLine } from "react-icons/ri";

import "./FiltersModal.scss";
import type { FiltersModalProps } from "./types";
import { Modal } from "../../../../components/ui/Modal/Modal";
import { TitleElem } from "../../../../components/ui/TextElem/Title/TitleElem";

export const FiltersModal = ({
  isOpen,
  onClose,
  title,
  children,
  onReset,
  onApply,
}: FiltersModalProps) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  if (!isOpen) return null;

  return (
    <Modal
      onClose={onClose}
      rootClassName="filters-modal filters-modal--open"
      overlayClassName="filters-modal__overlay"
      dialogClassName="filters-modal__panel"
      label={title}
      overlayLabel="Закрыть фильтры"
      initialFocusRef={closeButtonRef}
    >
      <div className="filters-modal__header">
        <div className="filters-modal__title-group">
          <TitleElem level={2} className="filters-modal__title">
            {title}
          </TitleElem>

          {onReset && (
            <button
              type="button"
              className="filters-modal__reset"
              onClick={onReset}
            >
              Очистить
            </button>
          )}
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          className="filters-modal__close"
          onClick={onClose}
          aria-label="Скрыть фильтры"
        >
          <RiCloseLine size={24} />
        </button>
      </div>

      <div className="filters-modal__content">{children}</div>

      {onApply && (
        <div className="filters-modal__footer">
          <button
            type="button"
            className="filters-modal__button filters-modal__button--primary"
            onClick={onApply}
          >
            Применить
          </button>
        </div>
      )}
    </Modal>
  );
};
