import type { ReactNode } from "react";

import { SidebarMenu } from "../../navigation/SidebarMenu/SidebarMenu";
import type { SidebarMenuItem } from "../../navigation/SidebarMenu/types";

type SidebarPageLayoutProps<T extends string> = {
  ariaLabel: string;
  navAriaLabel?: string;
  items: readonly SidebarMenuItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  footer?: ReactNode;
  hideMenu?: boolean;
  children: ReactNode;
};

export function SidebarPageLayout<T extends string>({
  ariaLabel,
  navAriaLabel,
  items,
  activeId,
  onSelect,
  footer,
  hideMenu = false,
  children,
}: SidebarPageLayoutProps<T>) {
  return (
    <div className="profile">
      <div className="container">
        <div
          className={`profile__layout${
            hideMenu ? " profile__layout--without-menu" : ""
          }`}
        >
          {!hideMenu && (
            <SidebarMenu
              ariaLabel={ariaLabel}
              navAriaLabel={navAriaLabel}
              items={items}
              activeId={activeId}
              onSelect={onSelect}
              footer={footer}
            />
          )}

          <div className="profile__main">{children}</div>
        </div>
      </div>
    </div>
  );
}
