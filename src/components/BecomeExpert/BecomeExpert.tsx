import { BECOME_EXPERT_STEPS } from "../../data/BecomeExpertData";
import { StepItem } from "../StepItem/StepItem";
import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import { TitleElem } from "../TextElem/Title/TitleElem";
import "./BecomeExpert.scss";

export const BecomeExpert = () => {
  return (
    <section className="become-expert">
      <div className="container">
        <div className="become-expert__wrapper">
          <div className="become-expert__content">
            <TitleElem level={2} className="become-expert__title">
              То, что вы знаете, кому-то нужно прямо сейчас.
            </TitleElem>
            <DescriptionElem className="become-expert__lead">
              Делитесь профессиональным опытом, помогайте решать задачи и
              зарабатывайте на консультациях.
            </DescriptionElem>
            <button type="button" className="become-expert__btn">
              Стать экспертом
            </button>
          </div>

          <div className="become-expert__card">
            <TitleElem level={3} className="become-expert__card-title">
              Как стать экспертом
            </TitleElem>

            <ol className="become-expert__list">
              {BECOME_EXPERT_STEPS.map((step) => (
                <StepItem key={step.number} variant="become-expert" {...step} />
              ))}
            </ol>

            <DescriptionElem className="become-expert__note">
              Работаете в нескольких сферах? Для каждой можно подать отдельную
              заявку.
            </DescriptionElem>
          </div>
        </div>
      </div>
    </section>
  );
};
