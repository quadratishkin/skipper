import type { IconType } from "react-icons";

import MaxLogo from "../../images/MaxLogo.svg?react";

export const MaxContactIcon: IconType = ({ size = 20 }) => (
  <MaxLogo width={size} height={size} aria-hidden="true" />
);
