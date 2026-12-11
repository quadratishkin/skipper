import { Link } from "react-router";

import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import "./NotFoundPage.scss";

export const NotFoundPage = () => (
  <section className="not-found" aria-label="Страница не найдена">
    <div className="container">
      <div className="not-found__content">
        <span className="not-found__code">404</span>

        <TitleElem level={1} className="not-found__title">
          Ничего не найдено
        </TitleElem>

        <DescriptionElem className="not-found__text">
          Такой страницы не существует или у вас нет к ней доступа.
        </DescriptionElem>

        <Link className="not-found__link" to={ROUTES.home}>
          На главную
        </Link>
      </div>
    </div>
  </section>
);
