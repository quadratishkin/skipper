import { FindExpertCard } from "./FindExpertCard";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../../constants/routes";
import "./FindExpert.scss";

export const FindExpert = () => {
  return (
    <section className="find-expert">
      <div className="container">
        <TitleElem level={1} className="find-expert__title">
          Доведите задачу до решения вместе с экспертом
        </TitleElem>

        <DescriptionElem className="find-expert__subtitle">
          Опишите ситуацию или найдите эксперта в каталоге — начните удобным
          способом.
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
