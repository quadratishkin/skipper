import { useState } from "react";
import { RiCheckboxCircleLine, RiStarFill } from "react-icons/ri";
import { Link } from "react-router";

import type { MentorCardProps } from "./types";
import { Avatar } from "../../../../components/ui/Avatar/Avatar";
import { DescriptionElem } from "../../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../../../constants/routes";
import { useAuth } from "../../../../hooks/useAuth";
import "./MentorCard.scss";

const VISIBLE_SKILLS_COUNT = 3;

export const MentorCard = ({ mentor }: MentorCardProps) => {
  const { user } = useAuth();
  const [areAllSkillsVisible, setAreAllSkillsVisible] = useState(false);

  const {
    id,
    firstName,
    lastName,
    avatar,
    rating,
    reviewsCount,
    completedWorks,
    industries,
    skills,
  } = mentor;

  const fullName = `${firstName} ${lastName}`;
  const isOwnProfile = user != null && String(user.id) === id;
  const profileRoute = isOwnProfile ? ROUTES.profile : ROUTES.mentor(id);
  const sortedIndustries = [...industries].sort((a, b) =>
    a.localeCompare(b, "ru"),
  );
  const visibleSkills = areAllSkillsVisible
    ? skills
    : skills.slice(0, VISIBLE_SKILLS_COUNT);
  const hiddenSkillsCount = skills.length - VISIBLE_SKILLS_COUNT;

  return (
    <article className="mentor-card">
      <Avatar
        className="mentor-card__avatar"
        src={avatar}
        name={firstName}
        lastName={lastName}
        size={72}
        color="muted"
        shape="rounded"
        fallback="icon"
      />

      <div className="mentor-card__info">
        <TitleElem level={3} className="mentor-card__name">
          <Link
            className="mentor-card__link"
            to={profileRoute}
            title={isOwnProfile ? "Перейти в мой профиль" : undefined}
          >
            {fullName}
          </Link>
        </TitleElem>

        {sortedIndustries.length > 0 && (
          <DescriptionElem className="mentor-card__industries">
            {sortedIndustries.join(", ")}
          </DescriptionElem>
        )}

        <DescriptionElem className="mentor-card__works">
          <RiCheckboxCircleLine size={18} aria-hidden="true" />
          Работ выполнено: {completedWorks}
        </DescriptionElem>

        {(reviewsCount ?? 0) > 0 && rating > 0 && (
          <span
            className="mentor-card__rating"
            aria-label={`Оценка ${rating.toFixed(1)}`}
          >
            <RiStarFill
              className="mentor-card__rating-icon"
              size={16}
              aria-hidden="true"
            />
            {rating.toFixed(1)}
          </span>
        )}
      </div>

      {skills.length > 0 && (
        <ul className="mentor-card__skills">
          {visibleSkills.map((skill) => (
            <li key={skill} className="mentor-card__skill">
              {skill}
            </li>
          ))}

          {hiddenSkillsCount > 0 && (
            <li>
              <button
                type="button"
                className="mentor-card__more"
                onClick={() => setAreAllSkillsVisible((prev) => !prev)}
                aria-expanded={areAllSkillsVisible}
              >
                {areAllSkillsVisible ? "Свернуть" : `ещё ${hiddenSkillsCount}`}
              </button>
            </li>
          )}
        </ul>
      )}
    </article>
  );
};
