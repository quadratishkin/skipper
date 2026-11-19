import type { ReactNode } from "react";
import type { IconType } from "react-icons";

export type SidebarMenuItem<T extends string> = {
  id: T;
  label: string;
  icon: IconType;
};

export type SidebarMenuProps<T extends string> = {
  title?: string;
  ariaLabel: string;
  navAriaLabel?: string;
  items: readonly SidebarMenuItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  footer?: ReactNode;
};
