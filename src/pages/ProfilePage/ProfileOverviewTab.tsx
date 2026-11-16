import type { PublicProfile } from "../../api/profile";
import { ProfileOverview } from "../../modules/ProfileOverview";

type ProfileOverviewTabProps = {
  profile: PublicProfile;
  displayName: string;
  avatarSrc: string | null;
  onAvatarChange: () => void;
  onAvatarDelete: () => void;
  onBecomeMentor?: () => void;
};

export const ProfileOverviewTab = ({
  profile,
  displayName,
  avatarSrc,
  onAvatarChange,
  onAvatarDelete,
  onBecomeMentor,
}: ProfileOverviewTabProps) => (
  <ProfileOverview
    profile={profile}
    displayName={displayName}
    avatarSrc={avatarSrc}
    onAvatarChange={onAvatarChange}
    onAvatarDelete={onAvatarDelete}
    onBecomeMentor={onBecomeMentor}
  />
);
