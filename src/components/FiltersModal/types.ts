import type { ReactNode } from "react";

export type FiltersModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  onReset?: () => void;
  onApply?: () => void;
};
