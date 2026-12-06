import { ProfileContacts } from "../ProfileContacts";
import { ProfileOverviewDetails } from "./components/ProfileOverviewDetails";
import { ProfileOverviewHeader } from "./components/ProfileOverviewHeader";
import { ProfileOverviewServices } from "./components/ProfileOverviewServices";
import { ProfileReviewsSlider } from "./components/ProfileReviewsSlider";
import type { ProfileOverviewProps } from "./types";
import { ContentBlock } from "../../components/ui/ContentBlock/ContentBlock";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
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
  const mentorProfile = profile.mentor_profile;
  const isEmptyProfile = !mentorProfile;

  const services = (mentorProfile?.services ?? []).filter(
    (service) => service.is_active !== false && service.title.trim(),
  );

  const stats = mentorProfile?.stats;
  const ratingLabel =
    stats?.rating_average != null ? stats.rating_average.toFixed(1) : null;
  const reviewRatingLabel = ratingLabel?.replace(".0", "") ?? null;

  return (
    <>
      <ProfileOverviewHeader
        profile={profile}
        reviews={reviews}
        displayName={displayName}
        avatarSrc={avatarSrc}
        isGuest={isGuest}
        onAvatarChange={onAvatarChange}
        onAvatarDelete={onAvatarDelete}
        onWriteClick={onWriteClick}
        onReportClick={onReportClick}
      />

      {!isGuest && isEmptyProfile && onBecomeMentor && (
        <ContentBlock className="profile-onboarding" ariaLabel="Стать ментором">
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
        </ContentBlock>
      )}

      <ProfileOverviewDetails mentorProfile={mentorProfile} />

      <ProfileOverviewServices services={services} />

      <ProfileContacts contacts={mentorProfile?.contacts ?? profile.contacts} />

      <ProfileReviewsSlider reviews={reviews} ratingLabel={reviewRatingLabel} />
    </>
  );
};
