import type { IconType } from "react-icons";
import { RiLinkedinLine } from "react-icons/ri";
import {
  SiGithub,
  SiGitlab,
  SiHabr,
  SiTelegram,
  SiVk,
  SiYoutube,
} from "react-icons/si";

import { MaxContactIcon } from "../components/ProfileContactIcons/MaxContactIcon";

export type ProfileContactPlatform = {
  key: string;
  label: string;
  icon: IconType;
  color: string;
  placeholder: string;
  buildUrl: (value: string) => string;
};

const buildContactUrl = (value: string, base: string): string => {
  const normalized = value.trim();

  if (/^https?:\/\//i.test(normalized)) return normalized;

  return `${base}${normalized.replace(/^@/, "")}`;
};

export const PROFILE_CONTACT_PLATFORMS: ProfileContactPlatform[] = [
  {
    key: "vk",
    label: "VK",
    icon: SiVk,
    color: "#0077FF",
    placeholder: "vk.com/username или @username",
    buildUrl: (value) => buildContactUrl(value, "https://vk.com/"),
  },
  {
    key: "telegram",
    label: "Telegram",
    icon: SiTelegram,
    color: "#26A5E4",
    placeholder: "@username",
    buildUrl: (value) => buildContactUrl(value, "https://t.me/"),
  },
  {
    key: "max",
    label: "MAX",
    icon: MaxContactIcon,
    color: "#5B4BFF",
    placeholder: "@username",
    buildUrl: (value) => buildContactUrl(value, "https://max.ru/"),
  },
  {
    key: "github",
    label: "GitHub",
    icon: SiGithub,
    color: "#181717",
    placeholder: "github.com/username",
    buildUrl: (value) => buildContactUrl(value, "https://github.com/"),
  },
  {
    key: "gitlab",
    label: "GitLab",
    icon: SiGitlab,
    color: "#FC6D26",
    placeholder: "gitlab.com/username",
    buildUrl: (value) => buildContactUrl(value, "https://gitlab.com/"),
  },
  {
    key: "habr_career",
    label: "Habr Карьера",
    icon: SiHabr,
    color: "#65A3BE",
    placeholder: "career.habr.com/username",
    buildUrl: (value) => buildContactUrl(value, "https://career.habr.com/"),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: RiLinkedinLine,
    color: "#0A66C2",
    placeholder: "linkedin.com/in/username",
    buildUrl: (value) => buildContactUrl(value, "https://www.linkedin.com/in/"),
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: SiYoutube,
    color: "#FF0000",
    placeholder: "@channel или youtube.com/...",
    buildUrl: (value) => buildContactUrl(value, "https://www.youtube.com/@"),
  },
];

const PROFILE_CONTACT_ALIASES: Record<string, string> = {
  tg: "telegram",
  giltab: "gitlab",
  "habr-career": "habr_career",
  habr: "habr_career",
  "linked-in": "linkedin",
};

export const normalizeProfileContactKey = (key: string): string => {
  const normalized = key.trim().toLowerCase();

  return PROFILE_CONTACT_ALIASES[normalized] ?? normalized;
};

export const getProfileContactPlatform = (
  key: string,
): ProfileContactPlatform | undefined => {
  const normalized = normalizeProfileContactKey(key);

  return PROFILE_CONTACT_PLATFORMS.find(
    (platform) => platform.key === normalized,
  );
};

export const getProfileContactLink = (key: string, value: string) => {
  const normalizedKey = normalizeProfileContactKey(key);
  const platform = getProfileContactPlatform(normalizedKey);
  const trimmedValue = value.trim();

  if (!trimmedValue) return null;

  const href = platform
    ? platform.buildUrl(trimmedValue)
    : /^https?:\/\//i.test(trimmedValue)
      ? trimmedValue
      : null;

  return {
    key: platform?.key ?? normalizedKey,
    label: platform?.label ?? key,
    icon: platform?.icon ?? null,
    color: platform?.color,
    href,
    value: trimmedValue.replace(/^https?:\/\//i, "").replace(/\/$/, ""),
  };
};
