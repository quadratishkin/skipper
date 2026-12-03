import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiChat3Line,
  RiCheckboxCircleLine,
  RiDeleteBinLine,
  RiFlagLine,
  RiPencilLine,
  RiStarFill,
  RiUserLine,
} from "react-icons/ri";

import { ProfileContacts } from "../ProfileContacts";
import { ProfileReviewCard, ReviewsHead } from "./ProfileReviews";
import type { ProfileOverviewProps } from "./types";
import { ServiceCard } from "../../components/domain/ServiceCard/ServiceCard";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { MarkdownText } from "../../components/ui/MarkdownText/MarkdownText";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useDropdown } from "../../hooks/useDropdown";
import {
  formatDateOrNull,
  formatReviewsCount,
  formatWorkPeriod,
} from "../../utils/formatters";
import "./ProfileOverview.scss";
import "./ProfileAvatar.scss";
import "./ProfileDetails.scss";

export const ProfileOverview = ({
  profile,
  reviews = [],
  displayName,
  avatarSrc,
  isGuest = false,
  onAvatarChange,
  onAvatarDelete,
  onWriteClick,
  onReportClick,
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
  const lastSeenDate = formatDateOrNull(profile.last_seen_at);

  const aboutText = mentorProfile?.about?.trim() ?? "";

  const expertiseGroups = mentorProfile
    ? [
        {
          title: "Отрасли",
          items: (mentorProfile.industries ?? []).map((item) => item.name),
        },
        {
          title: "Темы помощи",
          items: mentorProfile.help_topics ?? [],
        },
        {
          title: "Навыки",
          items: (mentorProfile.skills ?? []).map((item) => item.name),
        },
      ]
        .map((group) => ({
          ...group,
          items: group.items.map((item) => item.trim()).filter(Boolean),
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
    aboutText !== "" || expertiseGroups.length > 0 || workExperience.length > 0;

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
      new Date(second.created_at).getTime() -
      new Date(first.created_at).getTime(),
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

    // Не перехватываем клики по интерактивным элементам внутри карточки
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select")) return;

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
  const hasReportButton = isGuest && typeof onReportClick === "function";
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

            {(hasCardRating || hasReportButton) && (
              <div className="profile-card__top-actions">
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

                {hasReportButton && (
                  <button
                    type="button"
                    className="profile-card__report"
                    onClick={onReportClick}
                    aria-label="Пожаловаться на профиль"
                  >
                    <RiFlagLine size={16} aria-hidden="true" />
                    Пожаловаться
                  </button>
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

          <MainActiveButton onClick={onBecomeMentor}>
            Стать ментором
          </MainActiveButton>
        </section>
      )}

      {hasProfileDetails && (
        <div className="profile-block profile-details">
          {aboutText && (
            <section className="profile-details__section" aria-label="О себе">
              <TitleElem level={2} className="profile-block__title">
                О себе
              </TitleElem>

              <div className="profile-block__text">
                <MarkdownText source={aboutText} />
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
                      {group.items.map((item, index) => (
                        <li
                          className="profile-tags__item"
                          key={`${group.title}-${index}`}
                        >
                          {item}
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
                            <MarkdownText source={job.description} />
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
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </section>
      )}

      <ProfileContacts contacts={mentorProfile?.contacts ?? profile.contacts} />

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
