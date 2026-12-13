import { useState } from "react";

import { getInitials } from "../../../utils/formatters";

type ChatAvatarProps = {
  avatarUrl?: string | null;
  name: string;
  size: "small" | "header" | "message";
};

export const ChatAvatar = ({ avatarUrl, name, size }: ChatAvatarProps) => {
  const [brokenAvatarUrl, setBrokenAvatarUrl] = useState<string | null>(null);
  const showImage =
    Boolean(avatarUrl) && brokenAvatarUrl !== (avatarUrl ?? null);

  return (
    <span
      className={`messenger__avatar messenger__avatar--${size}`}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          className="messenger__avatar-image"
          src={avatarUrl ?? undefined}
          alt=""
          onError={() => setBrokenAvatarUrl(avatarUrl ?? null)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
};
