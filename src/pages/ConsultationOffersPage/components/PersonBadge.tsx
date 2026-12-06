import type { PublicProfile } from "../../../api/profile";
import { formatPersonName, getInitials } from "../../../utils/formatters";

type PersonBadgeProps = {
  profile?: PublicProfile;
  fallbackId: number;
};

export const PersonBadge = ({ profile, fallbackId }: PersonBadgeProps) => {
  const name = profile
    ? formatPersonName(profile.name, profile.last_name)
    : `Пользователь #${fallbackId}`;

  return (
    <div className="consultation-offers__person">
      <span className="consultation-offers__avatar" aria-hidden="true">
        {profile?.avatar_url ? (
          <img
            className="consultation-offers__avatar-image"
            src={profile.avatar_url}
            alt=""
          />
        ) : (
          getInitials(profile?.name ?? "П", profile?.last_name)
        )}
      </span>
      <span className="consultation-offers__person-name">{name}</span>
    </div>
  );
};
