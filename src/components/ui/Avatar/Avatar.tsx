import { useState, type CSSProperties } from "react";
import { RiUserLine } from "react-icons/ri";

import { getInitials } from "../../../utils/formatters";
import "./Avatar.scss";

export type AvatarColor =
  "accent" | "soft" | "muted" | "outlined" | "placeholder";

type AvatarSize = number | "fill";

type AvatarProps = {
  src?: string | null;
  name: string;
  lastName?: string;
  size?: AvatarSize;
  color?: AvatarColor;
  shape?: "circle" | "rounded";
  fallback?: "initials" | "icon";
  className?: string;
};

export const Avatar = ({
  src,
  name,
  lastName,
  size = 40,
  color = "accent",
  shape = "circle",
  fallback = "initials",
  className,
}: AvatarProps) => {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && brokenSrc !== src;
  const isFill = size === "fill";
  const classNames = [
    "avatar",
    `avatar--${color}`,
    `avatar--${shape}`,
    isFill && "avatar--fill",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const initials = getInitials(name, lastName) || "?";
  const style = isFill
    ? undefined
    : ({ "--avatar-size": `${size}px` } as CSSProperties);

  return (
    <span className={classNames} style={style} aria-hidden="true">
      {showImage ? (
        <img
          className="avatar__image"
          src={src ?? undefined}
          alt=""
          onError={() => setBrokenSrc(src ?? null)}
        />
      ) : fallback === "icon" ? (
        <RiUserLine className="avatar__fallback-icon" />
      ) : (
        initials
      )}
    </span>
  );
};
