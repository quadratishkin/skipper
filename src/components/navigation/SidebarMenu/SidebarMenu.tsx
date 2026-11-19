import "./SidebarMenu.scss";
import type { SidebarMenuProps } from "./types";

export function SidebarMenu<T extends string>({
  title = "Меню",
  ariaLabel,
  navAriaLabel,
  items,
  activeId,
  onSelect,
  footer,
}: SidebarMenuProps<T>) {
  return (
    <aside className="sidebar-menu" aria-label={ariaLabel}>
      <span className="sidebar-menu__title">{title}</span>

      <nav className="sidebar-menu__nav" aria-label={navAriaLabel ?? ariaLabel}>
        {items.map(({ id, label, icon: Icon }) => {
          const isActive = activeId === id;

          return (
            <button
              key={id}
              type="button"
              className={`sidebar-menu__item${
                isActive ? " sidebar-menu__item--active" : ""
              }`}
              onClick={() => onSelect(id)}
              aria-current={isActive ? "page" : undefined}
              aria-label={label}
              title={label}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {footer && <div className="sidebar-menu__footer">{footer}</div>}
    </aside>
  );
}
