import { Link } from "react-router";

import type { FindExpertCardProps } from "./types";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/TextElem/Title/TitleElem";
import "./FindExpertCard.scss";

export const FindExpertCard = ({
  title,
  text,
  buttonText,
  to,
  accent = false,
  recommended = false,
}: FindExpertCardProps) => {
  const cardClassName = `find-expert-card${
    accent ? " find-expert-card--accent" : ""
  }`;

  return (
    <article className={cardClassName}>
      {recommended && (
        <span className="find-expert-card__badge">Р РµРєРѕРјРµРЅРґСѓРµРј</span>
      )}

      <TitleElem level={2} className="find-expert-card__title">
        {title}
      </TitleElem>
      <DescriptionElem className="find-expert-card__text">
        {text}
      </DescriptionElem>

      <Link className="find-expert-card__btn" to={to}>
        {buttonText}
      </Link>
    </article>
  );
};
