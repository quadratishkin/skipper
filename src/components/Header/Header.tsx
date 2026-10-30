import { useEffect, useRef, useState } from "react";
import { RiCloseLine } from "react-icons/ri";
import { Link, useLocation, useNavigate } from "react-router";

import "./Header.scss";
import { ROUTES } from "../../constants/routes";
import { NAV_ITEMS } from "../../data/Pages";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../../images/Logo.svg?react";

export const Header = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, logout } = useAuth();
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
      if (isOpen || !window.matchMedia("(max-width: 768px)").matches) {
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
  const closeMenu = () => setIsOpen(false);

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
              {NAV_ITEMS.map(({ page, to, label }) => {
                const isActive = pathname === to;
                const className = `nav-menu__text${
                  isActive ? " nav-menu__text--active" : ""
                }`;

                return (
                  <li key={page} className="nav-menu__item">
                    <Link className={className} to={to} onClick={closeMenu}>
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              className="nav-menu__button"
              onClick={handleAuthClick}
              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading ? "Загрузка…" : isAuthenticated ? "Выход" : "Вход"}
            </button>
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
