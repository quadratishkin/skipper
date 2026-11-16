import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { RiCloseLine } from "react-icons/ri";

import "./FiltersModal.scss";
import type { FiltersModalProps } from "./types";
import { TitleElem } from "../../../../components/ui/TextElem/Title/TitleElem";

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export const FiltersModal = ({
  isOpen,
  onClose,
  title,
  children,
  onReset,
  onApply,
}: FiltersModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousActiveElement = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const panel = panelRef.current;

    closeButtonRef.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActiveElement?.focus();
    };
  }, [isOpen]);

  return createPortal(
    <div className={`filters-modal${isOpen ? " filters-modal--open" : ""}`}>
      <div
        className="filters-modal__overlay"
        onClick={() => onCloseRef.current()}
      />

      <div
        ref={panelRef}
        id="filters-modal"
        className="filters-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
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
            onClick={() => onCloseRef.current()}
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
      </div>
    </div>,
    document.body,
  );
};
