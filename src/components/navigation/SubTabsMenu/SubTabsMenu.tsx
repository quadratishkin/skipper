import type { SubTabsMenuProps } from "./types";
import "./SubTabsMenu.scss";

export function SubTabsMenu<T extends string>({
  ariaLabel,
  items,
  activeId,
  onSelect,
}: SubTabsMenuProps<T>) {
  return (
    <nav className="sub-tabs-menu" aria-label={ariaLabel}>
      {items.map(({ id, label, icon: Icon, count }) => {
        const isActive = activeId === id;

        return (
          <button
            key={id}
            type="button"
            className={`sub-tabs-menu__tab${
              isActive ? " sub-tabs-menu__tab--active" : ""
            }`}
            onClick={() => onSelect(id)}
            aria-current={isActive ? "page" : undefined}
            aria-label={label}
            title={label}
          >
            <Icon size={18} aria-hidden="true" />
            <span className="sub-tabs-menu__label">{label}</span>
            {typeof count === "number" && (
              <span className="sub-tabs-menu__count">{count}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
