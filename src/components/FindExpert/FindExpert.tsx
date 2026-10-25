import { FindExpertCard } from "./FindExpertCard";
import { ROUTES } from "../../constants/routes";
import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import { TitleElem } from "../TextElem/Title/TitleElem";
import "./FindExpert.scss";

export const FindExpert = () => {
  return (
    <section className="find-expert">
      <div className="container">
        <TitleElem level={1} className="find-expert__title">
          Найдите эксперта под свою задачу
        </TitleElem>

        <DescriptionElem className="find-expert__subtitle">
          Два способа — выберите, какой удобнее.
        </DescriptionElem>

        <div className="find-expert__grid">
          <FindExpertCard
            title="Опишите задачу"
            text="Эксперты сами предложат помощь. Вы выберете, с кем работать."
            buttonText="Составить заявку"
            to={ROUTES.createRequest}
          />

          <FindExpertCard
            title="Найдите эксперта"
            text="Изучите профили, опыт и отзывы. Напишите напрямую тому, кто подходит."
            buttonText="Перейти в каталог"
            to={ROUTES.catalog}
            accent
            recommended
          />
        </div>
      </div>
    </section>
  );
};
