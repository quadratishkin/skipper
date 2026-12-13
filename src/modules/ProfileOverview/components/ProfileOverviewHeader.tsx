import { useState } from "react";
import {
  RiChat3Line,
  RiCheckboxCircleLine,
  RiDeleteBinLine,
  RiFlagLine,
  RiPencilLine,
  RiStarFill,
  RiUserLine,
} from "react-icons/ri";

import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { useDropdown } from "../../../hooks/useDropdown";
import {
  formatDateOrNull,
  formatPersonName,
  formatReviewsCount,
} from "../../../utils/formatters";
import type { ProfileOverviewProps } from "../types";

type ProfileOverviewHeaderProps = Pick<
  ProfileOverviewProps,
  | "profile"
  | "reviews"
  | "displayName"
  | "avatarSrc"
  | "isGuest"
  | "onAvatarChange"
  | "onAvatarDelete"
  | "onWriteClick"
  | "onReportClick"
>;

export const ProfileOverviewHeader = ({
  profile,
  reviews = [],
  displayName,
  avatarSrc,
  isGuest = false,
  onAvatarChange,
  onAvatarDelete,
  onWriteClick,
  onReportClick,
}: ProfileOverviewHeaderProps) => {
  const {
    isOpen: isAvatarMenuOpen,
    toggle: toggleAvatarMenu,
    close: closeAvatarMenu,
    rootRef: avatarMenuRef,
  } = useDropdown();

  const mentorProfile = profile.mentor_profile;
  const profileName = formatPersonName(profile.name, profile.last_name);
  const name = displayName?.trim() || profileName || "Пользователь Skipper";
  const avatarPreview = avatarSrc || profile.avatar_url || null;
  const [brokenAvatarUrl, setBrokenAvatarUrl] = useState<string | null>(null);
  const showAvatarImage =
    avatarPreview !== null && brokenAvatarUrl !== avatarPreview;

  const isOnline = profile.is_online === true;
  const showOnlineStatus = isGuest && isOnline;
  const lastSeenDate = formatDateOrNull(profile.last_seen_at);

  const stats = mentorProfile?.stats;
  const acceptingNewClients = mentorProfile?.accepting_new_clients ?? true;
  const ratingLabel =
    stats?.rating_average != null ? stats.rating_average.toFixed(1) : null;
  const cardReviewsLabel = formatReviewsCount(
    reviews.length || stats?.reviews_count,
  );
  const completedWorks = stats?.completed_sessions_count;
  const hasCardRating = Boolean(ratingLabel || cardReviewsLabel);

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

  const avatarContent = showAvatarImage ? (
    <img
      src={avatarPreview}
      width="152"
      height="152"
      alt=""
      className="profile-avatar__image"
      onError={() => setBrokenAvatarUrl(avatarPreview)}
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
              <span className="profile-card__status-cross" aria-hidden="true" />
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
  );
};
