import type { ACCOUNT_TABS, PROFILE_TABS } from "./consts";
import type { ProfileForm } from "./profileSchema";

export type AccountTab = (typeof ACCOUNT_TABS)[number]["id"];

export type ProfileTab = (typeof PROFILE_TABS)[number]["id"];

export type ProfileLocationState = {
  profileTab?: ProfileTab;
};

export type ProfileField = {
  name: keyof ProfileForm;
  label: string;
  type: "text" | "email" | "tel" | "date";
  placeholder: string;
  autoComplete: string;
  wide?: boolean;
  readOnly?: boolean;
};
