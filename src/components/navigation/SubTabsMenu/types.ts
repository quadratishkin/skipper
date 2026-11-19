import type { IconType } from "react-icons";

export type SubTabsMenuItem<T extends string> = {
  id: T;
  label: string;
  icon: IconType;
  count?: number;
};

export type SubTabsMenuProps<T extends string> = {
  ariaLabel: string;
  items: readonly SubTabsMenuItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
};
