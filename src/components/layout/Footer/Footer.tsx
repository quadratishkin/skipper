import { Link } from "react-router";

import { DOCUMENTS } from "../../../constants/documents";
import { ROUTES } from "../../../constants/routes";
import Logo from "../../../images/Logo.svg?react";
import "./Footer.scss";

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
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
            <a
              href={DOCUMENTS.privacy.href}
              className="footer__legal-link"
              download={DOCUMENTS.privacy.downloadName}
            >
              Политика обработки персональных данных
            </a>
            <a
              href={DOCUMENTS.terms.href}
              className="footer__legal-link"
              download={DOCUMENTS.terms.downloadName}
            >
              Пользовательское соглашение
            </a>
            <a
              href={DOCUMENTS.distribution.href}
              className="footer__legal-link"
              download={DOCUMENTS.distribution.downloadName}
            >
              Согласие на распространение данных
            </a>
          </nav>

          <span className="footer__description">
            Платформа консультаций с экспертами
          </span>
        </div>
      </div>
    </footer>
  );
};
