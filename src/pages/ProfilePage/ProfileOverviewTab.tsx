import type { PublicProfile } from "../../api/profile";
import { ProfileOverview } from "../../modules/ProfileOverview";
import type { ProfileReview } from "../../types/review";

type ProfileOverviewTabProps = {
  profile: PublicProfile;
  reviews?: ProfileReview[];
  displayName: string;
  avatarSrc: string | null;
  onAvatarChange: () => void;
  onAvatarDelete: () => void;
  onBecomeMentor?: () => void;
};

export const ProfileOverviewTab = ({
  profile,
  reviews = [],
  displayName,
  avatarSrc,
  onAvatarChange,
  onAvatarDelete,
  onBecomeMentor,
}: ProfileOverviewTabProps) => (
  <ProfileOverview
    profile={profile}
    reviews={reviews}
    displayName={displayName}
    avatarSrc={avatarSrc}
    onAvatarChange={onAvatarChange}
    onAvatarDelete={onAvatarDelete}
    onBecomeMentor={onBecomeMentor}
  />
);
