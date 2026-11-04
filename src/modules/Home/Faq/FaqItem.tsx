import { RiArrowDownSLine, RiArrowUpSLine } from "react-icons/ri";

import type { FaqItemData } from "./types";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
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
        {isOpen ? (
          <RiArrowUpSLine className="faq__icon" size={22} aria-hidden="true" />
        ) : (
          <RiArrowDownSLine
            className="faq__icon"
            size={22}
            aria-hidden="true"
          />
        )}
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
