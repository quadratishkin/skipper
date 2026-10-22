import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import "./MessengerPage.scss";

export const MessengerPage = () => {
  return (
    <section className="messenger">
      <div className="container">
        <div className="messenger__wrapper">
          <TitleElem level={1} className="messenger__title">
            Чаты
          </TitleElem>

          <div className="messenger__empty">
            <DescriptionElem className="messenger__text">
              Здесь появятся переписки с экспертами после подключения
              мессенджера.
            </DescriptionElem>
          </div>
        </div>
      </div>
    </section>
  );
};
