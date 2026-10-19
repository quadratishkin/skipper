import type { ReactNode } from "react";

export interface IFiltersModal {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}
