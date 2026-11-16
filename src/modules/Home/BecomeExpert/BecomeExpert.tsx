import { useNavigate } from "react-router";

import { StepItem } from "../../../components/ui/StepItem/StepItem";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../../constants/routes";
import { BECOME_EXPERT_STEPS } from "../../../data/BecomeExpertData";
import { useAuth } from "../../../hooks/useAuth";
import "./BecomeExpert.scss";

export const BecomeExpert = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  const handleBecomeExpert = () => {
    if (isLoading) return;

    navigate(isAuthenticated ? ROUTES.mentorApplication : ROUTES.auth);
  };

  return (
    <section className="become-expert">
      <div className="container">
        <div className="become-expert__wrapper">
          <div className="become-expert__content">
            <TitleElem level={2} className="become-expert__title">
              То, что вы знаете, кому-то нужно прямо сейчас.
            </TitleElem>
            <DescriptionElem className="become-expert__lead">
              Зарабатывайте на консультациях, делитесь профессиональным опытом и
              помогайте решать задачи.
            </DescriptionElem>
            <button
              type="button"
              className="become-expert__btn"
              onClick={handleBecomeExpert}
            >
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
