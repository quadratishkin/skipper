import { RiThumbUpFill } from "react-icons/ri";

import { MainActiveButton } from "../../../components/ui/FormButtons";
import { Modal } from "../../../components/ui/Modal/Modal";
import "./ReviewThanksModal.scss";

type ReviewThanksModalProps = {
  onClose: () => void;
};

export const ReviewThanksModal = ({ onClose }: ReviewThanksModalProps) => (
  <Modal
    onClose={onClose}
    rootClassName="review-thanks"
    overlayClassName="review-thanks__overlay"
    dialogClassName="review-thanks__dialog"
    labelledBy="review-thanks-title"
    overlayLabel="Закрыть окно благодарности"
  >
    <div className="review-thanks__content">
      <span className="review-thanks__icon" aria-hidden="true">
        <RiThumbUpFill size={54} />
      </span>

      <h2 className="review-thanks__title" id="review-thanks-title">
        Спасибо за ваше мнение!
      </h2>

      <p className="review-thanks__text">
        Отзыв отправлен и поможет другим выбрать подходящего ментора.
      </p>

      <MainActiveButton onClick={onClose}>Закрыть</MainActiveButton>
    </div>
  </Modal>
);
