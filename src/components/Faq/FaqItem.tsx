import type { FaqItemData } from "./types";
import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import "./FaqItem.scss";

interface Props extends FaqItemData {
  isOpen: boolean;
  onToggle: () => void;
}

export const FaqItem = ({ question, answer, isOpen, onToggle }: Props) => {
  return (
    <li className={`faq__item${isOpen ? " faq__item--open" : ""}`}>
      <button
        type="button"
        className="faq__question"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="faq__question-text">{question}</span>
        <span className="faq__icon" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="faq__answer">
          <DescriptionElem className="faq__answer-text">
            {answer}
          </DescriptionElem>
        </div>
      )}
    </li>
  );
};
