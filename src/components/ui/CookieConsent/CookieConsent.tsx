import { Link } from "react-router";

import { ROUTES } from "../../../constants/routes";
import { ExtraButton, MainActiveButton } from "../FormButtons";
import "./CookieConsent.scss";

type CookieConsentProps = {
  onAccept: () => void;
  onDecline: () => void;
};

export const CookieConsent = ({ onAccept, onDecline }: CookieConsentProps) => (
  <aside
    className="cookie-consent"
    aria-label="Согласие на использование cookie"
  >
    <div className="cookie-consent__content">
      <h2 className="cookie-consent__title">Cookie и аналитика</h2>
      <p className="cookie-consent__text">
        Мы используем cookie и Яндекс Метрику, включая запись сессий (Вебвизор),
        чтобы анализировать работу сайта и улучшать сервис. Подробнее — в{" "}
        <Link className="cookie-consent__link" to={ROUTES.privacyPolicy}>
          Политике обработки персональных данных
        </Link>
        .
      </p>
    </div>

    <div className="cookie-consent__actions">
      <ExtraButton onClick={onDecline}>Только необходимые</ExtraButton>
      <MainActiveButton onClick={onAccept}>Принять</MainActiveButton>
    </div>
  </aside>
);
