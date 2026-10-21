import { useState, type ReactNode } from "react";
import {
  RiChat3Line,
  RiCheckboxCircleLine,
  RiPencilLine,
  RiStarFill,
  RiUserLine,
} from "react-icons/ri";

import type { PublicProfile } from "../../api/profile";
import { DescriptionElem } from "../../components/textElem/Description/DescriptionElem";
import { TitleElem } from "../../components/textElem/Title/TitleElem";
import { PROFILE_REVIEWS } from "../../data/ProfileData";
import "./ProfilePage.scss";

const VISIBLE_REVIEWS_COUNT = 3;

type ProfileOverviewProps = {
  profile: PublicProfile;
  displayName?: string;
  avatarSrc?: string | null;
  isGuest?: boolean;
  onAvatarClick?: () => void;
  onWriteClick?: () => void;
};

const formatLastSeenDate = (value?: string | null): string | null => {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

const formatMonth = (value?: string | null): string => {
  if (!value) return "";

  const match = /^(\d{4})-(\d{2})/.exec(value);
  if (!match) return value;

  const year = Number(match[1]);
  const month = Number(match[2]);

  if (!Number.isFinite(year) || month < 1 || month > 12) {
    return value;
  }

  return new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric",
  })
    .format(new Date(year, month - 1, 1))
    .replace(/\s*г\.$/, "");
};

const formatWorkPeriod = (
  start?: string | null,
  end?: string | null,
): string => {
  const startLabel = formatMonth(start);
  const endLabel = end ? formatMonth(end) : startLabel ? "настоящее время" : "";

  if (!startLabel) return endLabel;
  if (!endLabel) return startLabel;

  return `${startLabel} — ${endLabel}`;
};

const getWordForm = (
  value: number,
  forms: [string, string, string],
): string => {
  const abs = Math.abs(value) % 100;
  const lastDigit = abs % 10;

  if (abs > 10 && abs < 20) return forms[2];
  if (lastDigit > 1 && lastDigit < 5) return forms[1];
  if (lastDigit === 1) return forms[0];

  return forms[2];
};

const formatSessionsCount = (count?: number): string | null => {
  if (typeof count !== "number") return null;

  return `${count} ${getWordForm(count, ["сессия", "сессии", "сессий"])}`;
};

const formatReviewsCount = (count?: number): string | null => {
  if (typeof count !== "number") return null;

  return `${count} ${getWordForm(count, ["отзыв", "отзыва", "отзывов"])}`;
};

const formatPrice = (
  amount?: number,
  currency?: string,
): string | null => {
  if (typeof amount !== "number") return null;

  const currencyCode = currency || "RUB";

  try {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(amount / 100);
  } catch {
    return `${amount / 100} ${currencyCode}`;
  }
};

const renderFormattedText = (
  text: string,
  paragraphClassName: string,
): ReactNode =>
  text.split(/\n{2,}/).map((paragraph, paragraphIndex) => (
    <DescriptionElem
      key={paragraphIndex}
      className={paragraphClassName}
    >
      {paragraph.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={partIndex}>{part.slice(2, -2)}</strong>
        ) : (
          part
        ),
      )}
    </DescriptionElem>
  ));

export const ProfileOverview = ({
  profile,
  displayName,
  avatarSrc,
  isGuest = false,
  onAvatarClick,
  onWriteClick,
}: ProfileOverviewProps) => {
  const [areAllReviewsVisible, setAreAllReviewsVisible] = useState(false);

  const mentorProfile = profile.mentor_profile;
  const profileName = [profile.name, profile.last_name]
    .filter(Boolean)
    .join(" ");
  const name = displayName?.trim() || profileName || "Пользователь Skipper";
  const avatarPreview = avatarSrc || profile.avatar_url || null;

  const isOnline = profile.is_online === true;
  const showOnlineStatus = isGuest && isOnline;
  const lastSeenDate = formatLastSeenDate(profile.last_seen_at);

  const aboutText = mentorProfile?.about?.trim() ?? "";
  const helpText = mentorProfile?.help_description?.trim() ?? "";
  const isHelpEqualToAbout =
    aboutText !== "" && helpText !== "" && aboutText === helpText;
  const aboutContent = [aboutText, isHelpEqualToAbout ? "" : helpText]
    .filter(Boolean)
    .join("\n\n");

  const expertiseGroups = mentorProfile
    ? [
        {
          title: "Отрасли",
          items: mentorProfile.industries ?? [],
        },
        {
          title: "Темы помощи",
          items: mentorProfile.help_topics ?? [],
        },
        {
          title: "Навыки",
          items: mentorProfile.skills ?? [],
        },
      ]
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => item.name.trim()),
        }))
        .filter((group) => group.items.length > 0)
    : [];

  const workExperience = (mentorProfile?.work_experience ?? []).filter(
    (job) =>
      job.company_name?.trim() ||
      job.position?.trim() ||
      job.description?.trim(),
  );

  const hasProfileDetails =
    aboutContent !== "" ||
    expertiseGroups.length > 0 ||
    workExperience.length > 0;

  const services = (mentorProfile?.services ?? []).filter(
    (service) => service.is_active !== false && service.title.trim(),
  );

  const stats = mentorProfile?.stats;
  const acceptingNewClients =
    mentorProfile?.accepting_new_clients ?? true;
  const ratingLabel =
    stats?.rating_average != null ? stats.rating_average.toFixed(1) : null;
  const cardReviewsLabel = formatReviewsCount(stats?.reviews_count);
  const completedWorks = stats?.completed_sessions_count;
  const hasCardRating = Boolean(ratingLabel || cardReviewsLabel);

  const reviewRatingLabel = ratingLabel?.replace(".0", "") ?? null;
  const shouldShowReviews = Boolean(mentorProfile && stats?.reviews_count);

  const visibleReviews = areAllReviewsVisible
    ? PROFILE_REVIEWS
    : PROFILE_REVIEWS.slice(0, VISIBLE_REVIEWS_COUNT);

  const isAvatarEditable = !isGuest && typeof onAvatarClick === "function";
  const hasWriteButton = isGuest && typeof onWriteClick === "function";
  const hasMeta = completedWorks != null || Boolean(lastSeenDate);
  const cardClassName = [
    "profile-card",
    !hasWriteButton && "profile-card--no-write",
    !hasMeta && "profile-card--no-meta",
    !hasWriteButton && !hasMeta && "profile-card--no-footer",
  ]
    .filter(Boolean)
    .join(" ");

  const avatarContent = avatarPreview ? (
    <img
      src={avatarPreview}
      width="152"
      height="152"
      alt="Фотография профиля"
      className="profile-avatar__image"
    />
  ) : (
    <span className="profile-avatar__placeholder" aria-hidden="true">
      <RiUserLine />
    </span>
  );

  const avatarElement = isAvatarEditable ? (
    <button
      type="button"
      className="profile-avatar profile-avatar--card"
      onClick={onAvatarClick}
      aria-label="Изменить фото профиля"
      title="Изменить фото"
    >
      {avatarContent}

      <span className="profile-avatar__edit" aria-hidden="true">
        <RiPencilLine size={18} />
      </span>
    </button>
  ) : (
    <div className="profile-avatar profile-avatar--card profile-avatar--static">
      {avatarContent}
    </div>
  );

  return (
    <>
      <article className={cardClassName} aria-label="Профиль">
        <div className="profile-card__avatar-wrap">
          {avatarElement}

          {showOnlineStatus && (
            <span
              className="profile-card__online profile-card__online--avatar"
              title="Онлайн"
              role="img"
              aria-label="Онлайн"
            />
          )}
        </div>

        <div className="profile-card__content">
          <div className="profile-card__top">
            <div className="profile-card__identity">
              <div className="profile-card__name-row">
                <h1 className="profile-card__name">{name}</h1>

                {showOnlineStatus && (
                  <span
                    className="profile-card__online profile-card__online--name"
                    title="Онлайн"
                    role="img"
                    aria-label="Онлайн"
                  />
                )}
              </div>

              {mentorProfile?.headline?.trim() && (
                <DescriptionElem className="profile-card__headline">
                  {mentorProfile.headline}
                </DescriptionElem>
              )}
            </div>

            {hasCardRating && (
              <div className="profile-card__rating">
                {ratingLabel && (
                  <span className="profile-card__rating-value">
                    <RiStarFill size={18} aria-hidden="true" />
                    {ratingLabel}
                  </span>
                )}

                {ratingLabel && cardReviewsLabel && (
                  <span
                    className="profile-card__rating-divider"
                    aria-hidden="true"
                  />
                )}

                {cardReviewsLabel && (
                  <span className="profile-card__reviews">
                    {cardReviewsLabel}
                  </span>
                )}
              </div>
            )}
          </div>

          {mentorProfile && (
            <span
              className={`profile-card__status ${
                acceptingNewClients
                  ? "profile-card__status--open"
                  : "profile-card__status--closed"
              }`}
            >
              {acceptingNewClients ? (
                <RiCheckboxCircleLine size={16} aria-hidden="true" />
              ) : (
                <span
                  className="profile-card__status-cross"
                  aria-hidden="true"
                />
              )}
              {acceptingNewClients
                ? "Открыт к новым клиентам"
                : "Новых работ не принимает"}
            </span>
          )}

          {(completedWorks != null || lastSeenDate) && (
            <dl className="profile-card__meta">
              {completedWorks != null && (
                <div
                  className="profile-card__meta-item"
                  title={`Выполнено работ: ${completedWorks}`}
                >
                  <dt>Выполнено работ</dt>
                  <dd>{completedWorks}</dd>
                </div>
              )}

              {lastSeenDate && (
                <div
                  className="profile-card__meta-item profile-card__meta-item--last-seen"
                  title={`Последняя активность: ${lastSeenDate}`}
                >
                  <dt>Последняя активность</dt>
                  <dd>{lastSeenDate}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        {hasWriteButton && (
          <button
            type="button"
            className="profile-card__write"
            onClick={onWriteClick}
          >
            <RiChat3Line size={18} aria-hidden="true" />
            Написать
          </button>
        )}
      </article>

      {hasProfileDetails && (
        <div className="profile-block profile-details">
          {aboutContent && (
            <section
              className="profile-details__section"
              aria-label="О себе"
            >
              <TitleElem level={2} className="profile-block__title">
                О себе
              </TitleElem>

              <div className="profile-block__text">
                {renderFormattedText(
                  aboutContent,
                  "profile-block__paragraph",
                )}
              </div>
            </section>
          )}

          {expertiseGroups.length > 0 && (
            <section
              className="profile-details__section"
              aria-label="Экспертиза"
            >
              <TitleElem level={2} className="profile-block__title">
                Экспертиза
              </TitleElem>

              <div className="profile-expertise">
                {expertiseGroups.map((group) => (
                  <div
                    className="profile-expertise__group"
                    key={group.title}
                  >
                    <h3 className="profile-expertise__label">
                      {group.title}
                    </h3>

                    <ul className="profile-tags">
                      {group.items.map((item) => (
                        <li className="profile-tags__item" key={item.id}>
                          {item.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {workExperience.length > 0 && (
            <section
              className="profile-details__section"
              aria-label="Опыт работы"
            >
              <TitleElem level={2} className="profile-block__title">
                Опыт работы
              </TitleElem>

              <div className="profile-work">
                {workExperience.map((job, index) => {
                  const period = formatWorkPeriod(
                    job.start_date,
                    job.end_date,
                  );

                  return (
                    <article
                      className="profile-work__item"
                      key={`${job.company_name}-${job.start_date}-${index}`}
                    >
                      <span
                        className="profile-work__dot"
                        aria-hidden="true"
                      />

                      <div className="profile-work__content">
                        {(job.company_name?.trim() || period) && (
                          <div className="profile-work__head">
                            {job.company_name?.trim() && (
                              <h3 className="profile-work__place">
                                {job.company_name}
                              </h3>
                            )}

                            {period && (
                              <span className="profile-work__period">
                                {period}
                              </span>
                            )}
                          </div>
                        )}

                        {job.position?.trim() && (
                          <DescriptionElem className="profile-work__role">
                            {job.position}
                          </DescriptionElem>
                        )}

                        {job.description?.trim() && (
                          <div className="profile-work__description">
                            {renderFormattedText(
                              job.description,
                              "profile-work__paragraph",
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {services.length > 0 && (
        <section className="profile-block" aria-label="Услуги">
          <TitleElem level={2} className="profile-block__title">
            Услуги
          </TitleElem>

          <div className="profile-services">
            {services.map((service) => {
              const sessionsLabel = formatSessionsCount(
                service.sessions_count,
              );
              const durationLabel =
                service.session_duration_minutes != null
                  ? `${service.session_duration_minutes} мин`
                  : null;
              const meta = [sessionsLabel, durationLabel]
                .filter(Boolean)
                .join(" · ");
              const price = formatPrice(
                service.price_amount,
                service.currency,
              );

              return (
                <article className="profile-service" key={service.id}>
                  <div className="profile-service__head">
                    <h3 className="profile-service__title">
                      {service.title}
                    </h3>

                    {price && (
                      <span className="profile-service__price">
                        {price}
                      </span>
                    )}
                  </div>

                  {service.description?.trim() && (
                    <div className="profile-service__description">
                      {renderFormattedText(
                        service.description,
                        "profile-service__paragraph",
                      )}
                    </div>
                  )}

                  {meta && (
                    <DescriptionElem className="profile-service__meta">
                      {meta}
                    </DescriptionElem>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {shouldShowReviews && (
        <section
          className="profile-reviews-section"
          aria-label="Отзывы"
        >
          <div className="profile-reviews-head">
            <TitleElem
              level={2}
              className="profile-reviews-head__title"
            >
              Отзывы
            </TitleElem>

            <div className="profile-reviews-head__actions">
              {reviewRatingLabel && (
                <div className="profile-reviews-head__summary">
                  <RiStarFill size={14} aria-hidden="true" />
                  <span>Оценка {reviewRatingLabel} из 5</span>
                </div>
              )}

              <button
                type="button"
                className="profile-reviews-head__all"
                onClick={() =>
                  setAreAllReviewsVisible((prev) => !prev)
                }
                aria-expanded={areAllReviewsVisible}
                aria-controls="profile-reviews"
              >
                {areAllReviewsVisible ? "Свернуть" : "Показать все"}
              </button>
            </div>
          </div>

          <div className="profile-reviews" id="profile-reviews">
            {visibleReviews.map((review) => (
              <article className="profile-review" key={review.id}>
                <div className="profile-review__head">
                  <div
                    className="profile-review__rating"
                    role="img"
                    aria-label={`Оценка ${review.rating} из 5`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <RiStarFill
                        key={index}
                        size={16}
                        aria-hidden="true"
                        className={`profile-review__star${
                          index < Math.round(review.rating)
                            ? " profile-review__star--filled"
                            : ""
                        }`}
                      />
                    ))}
                  </div>

                  <span className="profile-review__score">
                    {review.rating.toFixed(1)}
                  </span>
                </div>

                <DescriptionElem className="profile-review__text">
                  {review.text}
                </DescriptionElem>

                <div className="profile-review__footer">
                  <span className="profile-review__author">
                    {review.author}
                  </span>

                  <span className="profile-review__date">
                    {review.date}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
};
