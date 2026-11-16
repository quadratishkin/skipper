import "./SidebarMenu.scss";
import type { SidebarMenuProps } from "./types";

export function SidebarMenu<T extends string>({
  title = "Меню",
  ariaLabel,
  navAriaLabel,
  items,
  activeId,
  onSelect,
}: SidebarMenuProps<T>) {
  return (
    <aside className="profile-sidebar" aria-label={ariaLabel}>
      <span className="profile-sidebar__title">{title}</span>

      <nav
        className="profile-sidebar__nav"
        aria-label={navAriaLabel ?? ariaLabel}
      >
        {items.map(({ id, label, icon: Icon }) => {
          const isActive = activeId === id;

          return (
            <button
              key={id}
              type="button"
              className={`profile-sidebar__item${
                isActive ? " profile-sidebar__item--active" : ""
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
    </aside>
  );
}
