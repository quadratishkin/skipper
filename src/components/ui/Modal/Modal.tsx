import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

import "./Modal.scss";

const FOCUSABLE_SELECTOR =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

type ModalProps = {
  onClose: () => void;
  children: ReactNode;
  rootClassName: string;
  overlayClassName: string;
  dialogClassName: string;
  labelledBy?: string;
  label?: string;
  overlayLabel?: string;
  canClose?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
};

export const Modal = ({
  onClose,
  children,
  rootClassName,
  overlayClassName,
  dialogClassName,
  labelledBy,
  label,
  overlayLabel = "Закрыть окно",
  canClose = true,
  initialFocusRef,
}: ModalProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const canCloseRef = useRef(canClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    canCloseRef.current = canClose;
  }, [canClose]);

  useEffect(() => {
    const previousActiveElement = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;

    document.body.style.overflow = "hidden";

    if (initialFocusRef?.current) {
      initialFocusRef.current.focus();
    } else {
      dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (canCloseRef.current) onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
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
  }, [initialFocusRef]);

  return createPortal(
    <div className={rootClassName}>
      <button
        type="button"
        className={`modal__overlay ${overlayClassName}`}
        onClick={() => {
          if (canCloseRef.current) onCloseRef.current();
        }}
        aria-label={overlayLabel}
        disabled={!canClose}
      />

      <div
        ref={dialogRef}
        className={dialogClassName}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};
