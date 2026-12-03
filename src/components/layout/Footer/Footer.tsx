import { Link } from "react-router";

import { DOCUMENTS } from "../../../constants/documents";
import { ROUTES } from "../../../constants/routes";
import Logo from "../../../images/Logo.svg?react";
import "./Footer.scss";

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__notice">
          В случае нарушения правил площадки или возникновения спорных ситуаций
          обращайтесь на почту{" "}
          <a className="footer__email" href="mailto:support@tskipper.ru">
            support@tskipper.ru
          </a>
          .
        </p>

        <div className="footer__wrapper">
          <div className="footer__left">
            <Link
              to={ROUTES.home}
              className="footer__logo-link"
              aria-label="На главную"
            >
              <Logo className="footer__logo" />
            </Link>

            <span className="footer__copyright">© 2026 Skipper</span>
          </div>

          <nav className="footer__legal" aria-label="Правовые документы">
            <Link to={DOCUMENTS.privacy.route} className="footer__legal-link">
              Политика обработки персональных данных
            </Link>
            <Link to={DOCUMENTS.terms.route} className="footer__legal-link">
              Пользовательское соглашение
            </Link>
            <Link
              to={DOCUMENTS.distribution.route}
              className="footer__legal-link"
            >
              Согласие на распространение данных
            </Link>
          </nav>

          <span className="footer__description">
            Платформа консультаций с экспертами
          </span>
        </div>
      </div>
    </footer>
  );
};
