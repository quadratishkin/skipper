import type { FormEvent } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import { TextArea } from "../../components/TextArea/TextArea";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import "./CreateRequestPage.scss";

export const CreateRequestPage = () => {
  const [searchParams] = useSearchParams();
  const initialDescription = searchParams.get("description") ?? "";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.info("Отправка заявок появится после подключения API");
  };

  return (
    <section className="create-request">
      <div className="container">
        <div className="create-request__wrapper">
          <TitleElem level={1} className="create-request__title">
            Создание заявки
          </TitleElem>

          <DescriptionElem className="create-request__lead">
            Опишите задачу подробнее — так экспертам будет проще откликнуться.
          </DescriptionElem>

          <form className="create-request__form" onSubmit={handleSubmit}>
            <label
              className="create-request__label"
              htmlFor="request-description"
            >
              Описание задачи
            </label>

            <TextArea
              id="request-description"
              name="description"
              className="create-request__textarea"
              defaultValue={initialDescription}
              ariaLabel="Описание задачи"
              placeholder="Например: нужна помощь с выбором направления и планом перехода"
            />

            <div className="create-request__actions">
              <button type="submit" className="create-request__btn">
                Отправить заявку
              </button>
            </div>
          </form>

          <DescriptionElem className="create-request__note">
            Отправка заявок станет доступна после подключения API.
          </DescriptionElem>
        </div>
      </div>
    </section>
  );
};
