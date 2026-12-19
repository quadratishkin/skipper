import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  RiAlertLine,
  RiCalendarCheckLine,
  RiChat3Line,
  RiCloseLine,
  RiCompass3Line,
  RiFileList3Line,
  RiLogoutBoxRLine,
  RiScales3Line,
  RiUserLine,
} from "react-icons/ri";
import { Link, useLocation, useNavigate } from "react-router";

import "./Header.scss";
import { NotificationsBell } from "./components/NotificationsBell";
import { Avatar } from "../../../components/ui/Avatar/Avatar";
import { MainActiveButton } from "../../../components/ui/FormButtons";
import { ROUTES } from "../../../constants/routes";
import { NAV_ITEMS, Pages } from "../../../data/Pages";
import { useAuth } from "../../../hooks/useAuth";
import { useUnreadChatsCount } from "../../../hooks/useUnreadChatsCount";
import Logo from "../../../images/Logo.svg?react";
import { UserRole } from "../../../types/user";

const MOBILE_NAV_BREAKPOINT = "(max-width: 900px)";

const NAV_ICONS: Partial<Record<Pages, IconType>> = {
  [Pages.CATALOG]: RiCompass3Line,
  [Pages.MESSENGER]: RiChat3Line,
  [Pages.CONSULTATION_OFFERS]: RiCalendarCheckLine,
  [Pages.REQUESTS]: RiFileList3Line,
};

const NavLabel = ({ text }: { text: string }) => (
  <span className="nav-menu__label">
    <span className="nav-menu__label-text">{text}</span>
    <span className="nav-menu__label-ghost" aria-hidden="true">
      {text}
    </span>
  </span>
);

export const Header = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const unreadChatsCount = useUnreadChatsCount();
  const isAdmin = user?.role === UserRole.ADMIN;
  const [isOpen, setIsOpen] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const updateHeaderHeight = () => {
      const height = header.getBoundingClientRect().height;
      document.documentElement.style.setProperty(
        "--header-height",
        `${height}px`,
      );
    };

    updateHeaderHeight();

    const resizeObserver = new ResizeObserver(updateHeaderHeight);
    resizeObserver.observe(header);
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateHeaderHeight);
      document.documentElement.style.removeProperty("--header-height");
    };
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // На десктопе и при открытом меню шапка всегда видна
      if (isOpen || !window.matchMedia(MOBILE_NAV_BREAKPOINT).matches) {
        setIsHeaderHidden(false);
        lastScrollY = currentScrollY;
        return;
      }

      // Не скрываем шапку в самом начале страницы
      if (currentScrollY <= 60) {
        setIsHeaderHidden(false);
        lastScrollY = currentScrollY;
        return;
      }

      const delta = currentScrollY - lastScrollY;

      // Небольшие колебания не должны дёргать шапку
      if (Math.abs(delta) < 6) return;

      setIsHeaderHidden(delta > 0);
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen]);

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleAuthClick = async () => {
    closeMenu();
    if (isLoading) return;

    if (isAuthenticated) {
      try {
        await logout();
      } catch {
        // AuthProvider уже очистил пользователя, даже если запрос logout упал
      } finally {
        navigate(ROUTES.home);
      }
    } else {
      navigate(ROUTES.auth);
    }
  };

  return (
    <header
      ref={headerRef}
      className={`header${isHeaderHidden && !isOpen ? " header--hidden" : ""}`}
    >
      <div className="container">
        <nav className="nav-menu">
          <Link
            to={ROUTES.home}
            aria-label="На главную"
            className="nav-menu__logo-link"
            onClick={closeMenu}
          >
            <Logo className="nav-menu__logo" />
          </Link>

          <button
            type="button"
            className="nav-menu__burger"
            onClick={toggleMenu}
            aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={isOpen}
          >
            <span />
            <span />
            <span />
          </button>

          <div
            className={`nav-menu__mobile-wrapper${
              isOpen ? " nav-menu__mobile-wrapper--open" : ""
            }`}
          >
            <div className="nav-menu__mobile-head">
              <Link
                to={ROUTES.home}
                className="nav-menu__mobile-logo"
                aria-label="На главную"
                onClick={closeMenu}
              >
                <Logo className="nav-menu__mobile-logo-image" />
              </Link>

              <button
                type="button"
                className="nav-menu__mobile-close"
                onClick={closeMenu}
                aria-label="Закрыть меню"
              >
                <RiCloseLine size={28} aria-hidden="true" />
              </button>
            </div>

            <ul className="nav-menu__links">
              {isAuthenticated && (
                <li className="nav-menu__item nav-menu__item--mobile-only">
                  <Link
                    className={`nav-menu__text${
                      pathname === ROUTES.profile
                        ? " nav-menu__text--active"
                        : ""
                    }`}
                    to={ROUTES.profile}
                    onClick={closeMenu}
                  >
                    <RiUserLine
                      className="nav-menu__icon"
                      size={20}
                      aria-hidden="true"
                    />
                    <NavLabel text="Профиль" />
                  </Link>
                </li>
              )}

              {isAdmin ? (
                <>
                  <li className="nav-menu__item">
                    <Link
                      className={`nav-menu__text${
                        pathname === ROUTES.adminApplications
                          ? " nav-menu__text--active"
                          : ""
                      }`}
                      to={ROUTES.adminApplications}
                      onClick={closeMenu}
                    >
                      <RiFileList3Line
                        className="nav-menu__icon"
                        size={20}
                        aria-hidden="true"
                      />
                      <NavLabel text="Заявки" />
                    </Link>
                  </li>
                  <li className="nav-menu__item">
                    <Link
                      className={`nav-menu__text${
                        pathname === ROUTES.adminReports
                          ? " nav-menu__text--active"
                          : ""
                      }`}
                      to={ROUTES.adminReports}
                      onClick={closeMenu}
                    >
                      <RiAlertLine
                        className="nav-menu__icon"
                        size={20}
                        aria-hidden="true"
                      />
                      <NavLabel text="Обращения" />
                    </Link>
                  </li>
                  <li className="nav-menu__item">
                    <Link
                      className={`nav-menu__text${
                        pathname === ROUTES.adminDisputes
                          ? " nav-menu__text--active"
                          : ""
                      }`}
                      to={ROUTES.adminDisputes}
                      onClick={closeMenu}
                    >
                      <RiScales3Line
                        className="nav-menu__icon"
                        size={20}
                        aria-hidden="true"
                      />
                      <NavLabel text="Споры" />
                    </Link>
                  </li>
                </>
              ) : (
                NAV_ITEMS.map(({ page, to, label }) => {
                  const isActive =
                    pathname === to ||
                    (to === ROUTES.requests &&
                      pathname.startsWith(`${ROUTES.requests}/`));
                  const className = `nav-menu__text${
                    isActive ? " nav-menu__text--active" : ""
                  }`;
                  const ItemIcon = NAV_ICONS[page];

                  return (
                    <li key={page} className="nav-menu__item">
                      <Link className={className} to={to} onClick={closeMenu}>
                        {ItemIcon && (
                          <ItemIcon
                            className="nav-menu__icon"
                            size={20}
                            aria-hidden="true"
                          />
                        )}
                        <NavLabel text={label} />
                        {page === Pages.MESSENGER && unreadChatsCount > 0 && (
                          <span
                            className="nav-menu__badge"
                            aria-label={`Чатов с непрочитанными сообщениями: ${unreadChatsCount}`}
                          >
                            {unreadChatsCount > 99 ? "99+" : unreadChatsCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })
              )}

              {isAuthenticated && (
                <li className="nav-menu__item nav-menu__item--mobile-only">
                  <button
                    type="button"
                    className="nav-menu__text nav-menu__text--logout"
                    onClick={handleAuthClick}
                  >
                    <RiLogoutBoxRLine
                      className="nav-menu__icon"
                      size={20}
                      aria-hidden="true"
                    />
                    Выйти
                  </button>
                </li>
              )}
            </ul>

            {isLoading ? (
              <MainActiveButton
                className="nav-menu__button"
                disabled
                aria-busy="true"
              >
                Загрузка…
              </MainActiveButton>
            ) : isAuthenticated ? (
              <div className="nav-menu__actions">
                {!isAdmin && <NotificationsBell />}
                <Link
                  to={ROUTES.profile}
                  className="nav-menu__user-button nav-menu__user-button--desktop"
                  aria-label="Перейти в профиль"
                  onClick={closeMenu}
                >
                  <Avatar
                    src={user?.avatar_url}
                    name={user?.name ?? ""}
                    lastName={user?.last_name}
                    size={38}
                    color="placeholder"
                    fallback="icon"
                  />
                </Link>
              </div>
            ) : (
              <MainActiveButton
                className="nav-menu__button"
                onClick={handleAuthClick}
              >
                Вход
              </MainActiveButton>
            )}
          </div>
        </nav>
      </div>

      {isOpen && (
        <button
          type="button"
          className="nav-menu__overlay"
          onClick={closeMenu}
          aria-label="Закрыть меню"
        />
      )}
    </header>
  );
};
