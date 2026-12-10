import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCloseLine,
} from "react-icons/ri";
import { Link, useNavigate } from "react-router";

import { MentorApplicationAttachments } from "./components/MentorApplicationAttachments";
import { MentorApplicationStepOne } from "./components/MentorApplicationStepOne";
import { MentorApplicationStepThree } from "./components/MentorApplicationStepThree";
import { MentorApplicationStepTwo } from "./components/MentorApplicationStepTwo";
import { STEPS } from "./mentorApplicationValidation";
import { useMentorApplicationForm } from "./useMentorApplicationForm";
import { ExtraButton, MainActiveButton } from "../../components/ui/FormButtons";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import "./MentorApplicationPage.scss";

export const MentorApplicationPage = () => {
  const navigate = useNavigate();
  const form = useMentorApplicationForm();

  if (form.isApplicationLoading) {
    return (
      <section className="mentor-application">
        <div className="container">
          <div className="mentor-application__wrapper">
            <TitleElem level={1} className="mentor-application__title">
              Загрузка заявки…
            </TitleElem>
          </div>
        </div>
      </section>
    );
  }

  if (form.isAttachmentsOnly) {
    return (
      <section className="mentor-application">
        <div className="container">
          <div className="mentor-application__wrapper">
            <div className="mentor-application__head">
              <TitleElem level={1} className="mentor-application__title">
                Изменить вложения
              </TitleElem>

              <Link
                to={ROUTES.profile}
                className="mentor-application__close"
                aria-label="Закрыть редактирование вложений"
              >
                <RiCloseLine size={24} aria-hidden="true" />
              </Link>
            </div>

            <MentorApplicationAttachments form={form} />

            <div className="mentor-application__submit">
              <ExtraButton
                onClick={() =>
                  navigate(ROUTES.profile, {
                    state: { profileTab: "mentorship" },
                  })
                }
              >
                Отмена
              </ExtraButton>

              <MainActiveButton
                type="button"
                onClick={() => void form.handleSaveAttachments()}
                disabled={form.isSubmitting || form.isApplicationLoading}
              >
                {form.isSubmitting ? "Сохранение..." : "Сохранить"}
              </MainActiveButton>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mentor-application">
      <div className="container">
        <div className="mentor-application__wrapper">
          <div className="mentor-application__head">
            <TitleElem level={1} className="mentor-application__title">
              {form.isEditMode
                ? "Редактирование заявки"
                : "Заявка на менторство"}
            </TitleElem>

            <Link
              to={ROUTES.profile}
              className="mentor-application__close"
              aria-label="Закрыть заявку"
            >
              <RiCloseLine size={24} aria-hidden="true" />
            </Link>
          </div>

          <div className="mentor-application__stepper">
            <span className="mentor-application__step-label">
              Шаг {form.step}
            </span>

            <div
              className="mentor-application__dots"
              aria-label={`Шаг ${form.step} из ${STEPS.length}`}
            >
              {STEPS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`mentor-application__dot${
                    item === form.step ? " mentor-application__dot--active" : ""
                  }`}
                  onClick={() => form.handleStepChange(item)}
                  aria-label={`Перейти к шагу ${item}`}
                  aria-current={item === form.step ? "step" : undefined}
                />
              ))}
            </div>

            <div className="mentor-application__nav">
              <MainActiveButton
                className="mentor-application__nav-btn"
                onClick={form.handleBack}
                disabled={form.step === 1}
                aria-label="Назад"
              >
                <RiArrowLeftSLine
                  size={20}
                  className="mentor-application__btn-icon"
                  aria-hidden="true"
                />
                <span className="mentor-application__btn-text">Назад</span>
              </MainActiveButton>

              <MainActiveButton
                className="mentor-application__nav-btn"
                onClick={form.handleNext}
                disabled={form.step === 3}
                aria-label="Вперёд"
              >
                <RiArrowRightSLine
                  size={20}
                  className="mentor-application__btn-icon"
                  aria-hidden="true"
                />
                <span className="mentor-application__btn-text">Вперёд</span>
              </MainActiveButton>
            </div>
          </div>

          <form
            className="mentor-application__form"
            onSubmit={(event) => {
              event.preventDefault();
              void form.handleSubmit();
            }}
          >
            {form.step === 1 && <MentorApplicationStepOne form={form} />}

            {form.step === 2 && <MentorApplicationStepTwo form={form} />}

            {form.step === 3 && <MentorApplicationStepThree form={form} />}

            <div className="mentor-application__submit">
              {form.isEditMode && (
                <ExtraButton
                  onClick={() =>
                    navigate(ROUTES.profile, {
                      state: { profileTab: "mentorship" },
                    })
                  }
                >
                  Отмена
                </ExtraButton>
              )}

              <MainActiveButton
                type="submit"
                disabled={form.isSubmitting || form.isApplicationLoading}
              >
                {form.isSubmitting
                  ? "Отправка..."
                  : form.isApplicationLoading
                    ? "Загрузка..."
                    : form.isEditMode
                      ? "Редактировать"
                      : "Оставить заявку"}
              </MainActiveButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
