import type { PublicProfile } from "../../../api/profile";
import { Avatar } from "../../../components/ui/Avatar/Avatar";
import { formatPersonName } from "../../../utils/formatters";

type PersonBadgeProps = {
  profile?: PublicProfile;
  fallbackId: number;
};

export const PersonBadge = ({ profile, fallbackId }: PersonBadgeProps) => {
  const name = profile
    ? formatPersonName(profile.name, profile.last_name)
    : `Пользователь ${fallbackId}`;

  return (
    <div className="consultation-offers__person">
      <Avatar
        src={profile?.avatar_url}
        name={profile?.name ?? "П"}
        lastName={profile?.last_name}
        size={40}
        color="muted"
      />
      <span className="consultation-offers__person-name">{name}</span>
    </div>
  );
};
