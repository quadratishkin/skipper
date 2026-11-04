import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiChat3Line,
  RiCheckboxCircleLine,
  RiDeleteBinLine,
  RiPencilLine,
  RiStarFill,
  RiUserLine,
} from "react-icons/ri";

import type { PublicProfile } from "../../api/profile";
import { useDropdown } from "../../hooks/useDropdown";
import type { ProfileReview } from "../../types/review";
import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import { TitleElem } from "../TextElem/Title/TitleElem";
import "./ProfileOverview.scss";

type ProfileOverviewProps = {
  profile: PublicProfile;
  reviews?: ProfileReview[];
  displayName?: string;
  avatarSrc?: string | null;
  isGuest?: boolean;
  onAvatarChange?: () => void;
  onAvatarDelete?: () => void;
  onWriteClick?: () => void;
  onBecomeMentor?: () => void;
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

const formatPrice = (amount?: number, currency?: string): string | null => {
  if (typeof amount !== "number") return null;

  const currencyCode = currency || "RUB";

  try {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currencyCode}`;
  }
};

const renderFormattedText = (
  text: string,
  paragraphClassName: string,
): ReactNode =>
  text.split(/\n{2,}/).map((paragraph, paragraphIndex) => (
    <DescriptionElem key={paragraphIndex} className={paragraphClassName}>
      {paragraph
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, partIndex) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={partIndex}>{part.slice(2, -2)}</strong>
          ) : (
            part
          ),
        )}
    </DescriptionElem>
  ));

const parseReviewDate = (value: string): number => {
  const dottedDate = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);

  if (dottedDate) {
    const [, day, month, year] = dottedDate;
    return new Date(Number(year), Number(month) - 1, Number(day)).getTime();
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};

const ProfileReviewCard = ({ review }: { review: ProfileReview }) => (
  <article className="profile-review">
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

      <span className="profile-review__score">{review.rating.toFixed(1)}</span>
    </div>

    <DescriptionElem className="profile-review__text">
      {review.text}
    </DescriptionElem>

    <div className="profile-review__footer">
      <span className="profile-review__author">{review.author}</span>

      <span className="profile-review__date">{review.date}</span>
    </div>
  </article>
);

type ReviewsHeadProps = {
  ratingLabel: string | null;
  children?: ReactNode;
};

const ReviewsHead = ({ ratingLabel, children }: ReviewsHeadProps) => (
  <div className="profile-reviews-head">
    <TitleElem level={2} className="profile-reviews-head__title">
      Отзывы
    </TitleElem>

    <div className="profile-reviews-head__actions">
      {ratingLabel && (
        <div className="profile-reviews-head__summary">
          <RiStarFill size={14} aria-hidden="true" />
          <span>Оценка {ratingLabel} из 5</span>
        </div>
      )}

      {children}
    </div>
  </div>
);

export const ProfileOverview = ({
  profile,
  reviews = [],
  displayName,
  avatarSrc,
  isGuest = false,
  onAvatarChange,
  onAvatarDelete,
  onWriteClick,
  onBecomeMentor,
}: ProfileOverviewProps) => {
  const {
    isOpen: isAvatarMenuOpen,
    toggle: toggleAvatarMenu,
    close: closeAvatarMenu,
    rootRef: avatarMenuRef,
  } = useDropdown();
  const [canScrollReviewsLeft, setCanScrollReviewsLeft] = useState(false);
  const [canScrollReviewsRight, setCanScrollReviewsRight] = useState(false);
  const reviewsSliderRef = useRef<HTMLDivElement>(null);
  const sliderDragRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  } | null>(null);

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
  const acceptingNewClients = mentorProfile?.accepting_new_clients ?? true;
  const ratingLabel =
    stats?.rating_average != null ? stats.rating_average.toFixed(1) : null;
  const cardReviewsLabel = formatReviewsCount(
    reviews.length || stats?.reviews_count,
  );
  const completedWorks = stats?.completed_sessions_count;
  const hasCardRating = Boolean(ratingLabel || cardReviewsLabel);

  const reviewRatingLabel = ratingLabel?.replace(".0", "") ?? null;
  const shouldShowReviews = Boolean(mentorProfile && reviews.length > 0);

  const reviewsByNewest = [...reviews].sort(
    (first, second) =>
      parseReviewDate(second.date) - parseReviewDate(first.date),
  );

  const handleSliderScroll = (direction: -1 | 1) => {
    const slider = reviewsSliderRef.current;
    if (!slider) return;

    const card = slider.querySelector<HTMLElement>(".profile-review");
    const step = card ? card.offsetWidth + 20 : slider.clientWidth * 0.8;

    slider.scrollBy({ left: step * direction, behavior: "smooth" });
  };

  const handleSliderPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    // Свайп на тач-устройствах обрабатывает сам браузер
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    const slider = reviewsSliderRef.current;
    if (!slider) return;

    sliderDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: slider.scrollLeft,
    };

    slider.setPointerCapture(event.pointerId);
    slider.classList.add("profile-reviews-slider--dragging");
  };

  const handleSliderPointerMove = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = reviewsSliderRef.current;
    const drag = sliderDragRef.current;

    if (!slider || !drag || drag.pointerId !== event.pointerId) return;

    slider.scrollLeft = drag.startScrollLeft - (event.clientX - drag.startX);
  };

  const handleSliderPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const slider = reviewsSliderRef.current;
    const drag = sliderDragRef.current;

    if (!slider || !drag || drag.pointerId !== event.pointerId) return;

    sliderDragRef.current = null;
    slider.classList.remove("profile-reviews-slider--dragging");

    if (slider.hasPointerCapture(event.pointerId)) {
      slider.releasePointerCapture(event.pointerId);
    }
  };

  const updateReviewsScrollState = useCallback(() => {
    const slider = reviewsSliderRef.current;
    if (!slider) return;

    const maxScrollLeft = slider.scrollWidth - slider.clientWidth;

    setCanScrollReviewsLeft(slider.scrollLeft > 1);
    setCanScrollReviewsRight(slider.scrollLeft < maxScrollLeft - 1);
  }, []);

  // Пересчитываем доступность стрелок при изменении размеров ленты
  useEffect(() => {
    const slider = reviewsSliderRef.current;
    if (!slider) return;

    updateReviewsScrollState();

    const resizeObserver = new ResizeObserver(updateReviewsScrollState);
    resizeObserver.observe(slider);

    const track = slider.firstElementChild;
    if (track) resizeObserver.observe(track);

    return () => resizeObserver.disconnect();
  }, [updateReviewsScrollState, shouldShowReviews]);

  const isAvatarEditable = !isGuest && typeof onAvatarChange === "function";
  const hasWriteButton = isGuest && typeof onWriteClick === "function";
  const hasMeta = completedWorks != null || Boolean(lastSeenDate);
  const isEmptyProfile = !mentorProfile;
  const cardClassName = [
    "profile-card",
    isEmptyProfile && "profile-card--empty",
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
      onClick={toggleAvatarMenu}
      aria-label="Действия с фото профиля"
      aria-haspopup="menu"
      aria-expanded={isAvatarMenuOpen}
      aria-controls="profile-avatar-menu"
      title="Действия с фото"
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
        <div className="profile-card__avatar-wrap" ref={avatarMenuRef}>
          {avatarElement}

          {showOnlineStatus && (
            <span
              className="profile-card__online profile-card__online--avatar"
              title="Онлайн"
              role="img"
              aria-label="Онлайн"
            />
          )}

          {isAvatarEditable && isAvatarMenuOpen && (
            <div
              className="profile-avatar-menu"
              id="profile-avatar-menu"
              role="menu"
              aria-label="Действия с фото профиля"
            >
              <button
                type="button"
                role="menuitem"
                className="profile-avatar-menu__item"
                onClick={() => {
                  closeAvatarMenu();
                  onAvatarChange?.();
                }}
              >
                <RiPencilLine size={16} aria-hidden="true" />
                Заменить фото
              </button>

              <button
                type="button"
                role="menuitem"
                className="profile-avatar-menu__item profile-avatar-menu__item--danger"
                onClick={() => {
                  closeAvatarMenu();
                  onAvatarDelete?.();
                }}
                disabled={!avatarPreview || !onAvatarDelete}
              >
                <RiDeleteBinLine size={16} aria-hidden="true" />
                Удалить фото
              </button>
            </div>
          )}
        </div>

        <div className="profile-card__content">
          <div className="profile-card__top">
            <div className="profile-card__identity">
              <div className="profile-card__name-row">
                <TitleElem level={1} className="profile-card__name">
                  {name}
                </TitleElem>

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

      {!isGuest && isEmptyProfile && onBecomeMentor && (
        <section
          className="profile-block profile-onboarding"
          aria-label="Стать ментором"
        >
          <div className="profile-onboarding__content">
            <TitleElem level={2} className="profile-block__title">
              Вы сейчас менти
            </TitleElem>

            <DescriptionElem className="profile-onboarding__text">
              Хотите зарабатывать на своих знаниях и консультациях?
            </DescriptionElem>
          </div>

          <button
            type="button"
            className="profile-onboarding__btn"
            onClick={onBecomeMentor}
          >
            Стать ментором
          </button>
        </section>
      )}

      {hasProfileDetails && (
        <div className="profile-block profile-details">
          {aboutContent && (
            <section className="profile-details__section" aria-label="О себе">
              <TitleElem level={2} className="profile-block__title">
                О себе
              </TitleElem>

              <div className="profile-block__text">
                {renderFormattedText(aboutContent, "profile-block__paragraph")}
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
                  <div className="profile-expertise__group" key={group.title}>
                    <TitleElem level={3} className="profile-expertise__label">
                      {group.title}
                    </TitleElem>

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
                  const period = formatWorkPeriod(job.start_date, job.end_date);

                  return (
                    <article
                      className="profile-work__item"
                      key={`${job.company_name}-${job.start_date}-${index}`}
                    >
                      <span className="profile-work__dot" aria-hidden="true" />

                      <div className="profile-work__content">
                        {(job.company_name?.trim() || period) && (
                          <div className="profile-work__head">
                            {job.company_name?.trim() && (
                              <TitleElem
                                level={3}
                                className="profile-work__place"
                              >
                                {job.company_name}
                              </TitleElem>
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
              const sessionsLabel = formatSessionsCount(service.sessions_count);
              const durationLabel =
                service.session_duration_minutes != null
                  ? `${service.session_duration_minutes} мин`
                  : null;
              const meta = [sessionsLabel, durationLabel]
                .filter(Boolean)
                .join(" · ");
              const price = formatPrice(service.price_amount, service.currency);

              return (
                <article className="profile-service" key={service.id}>
                  <div className="profile-service__head">
                    <TitleElem level={3} className="profile-service__title">
                      {service.title}
                    </TitleElem>

                    {price && (
                      <span className="profile-service__price">{price}</span>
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
          className="profile-reviews-section profile-reviews-section--slider"
          aria-label="Отзывы — горизонтальная лента с прокруткой"
        >
          <ReviewsHead ratingLabel={reviewRatingLabel}>
            <div className="profile-reviews-scroll-controls">
              <button
                type="button"
                className="profile-reviews-scroll-controls__btn"
                onClick={() => handleSliderScroll(-1)}
                disabled={!canScrollReviewsLeft}
                title="Предыдущие отзывы"
                aria-label="Предыдущие отзывы"
              >
                <RiArrowLeftSLine size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="profile-reviews-scroll-controls__btn"
                onClick={() => handleSliderScroll(1)}
                disabled={!canScrollReviewsRight}
                title="Следующие отзывы"
                aria-label="Следующие отзывы"
              >
                <RiArrowRightSLine size={20} aria-hidden="true" />
              </button>
            </div>
          </ReviewsHead>

          <div
            className="profile-reviews-slider"
            ref={reviewsSliderRef}
            role="region"
            aria-label="Лента отзывов"
            tabIndex={0}
            onPointerDown={handleSliderPointerDown}
            onPointerMove={handleSliderPointerMove}
            onPointerUp={handleSliderPointerEnd}
            onPointerCancel={handleSliderPointerEnd}
            onLostPointerCapture={handleSliderPointerEnd}
            onScroll={updateReviewsScrollState}
          >
            <div className="profile-reviews-slider__track">
              {reviewsByNewest.map((review) => (
                <ProfileReviewCard key={review.id} review={review} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
