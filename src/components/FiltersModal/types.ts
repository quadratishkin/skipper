import type { ReactNode } from "react";

export interface FiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  onReset?: () => void;
  onApply?: () => void;
}
