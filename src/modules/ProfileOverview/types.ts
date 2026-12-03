import type { ReactNode } from "react";

import type { PublicProfile } from "../../api/profile";
import type { ProfileReview } from "../../types/review";

export type ProfileOverviewProps = {
  profile: PublicProfile;
  reviews?: ProfileReview[];
  displayName?: string;
  avatarSrc?: string | null;
  isGuest?: boolean;
  onAvatarChange?: () => void;
  onAvatarDelete?: () => void;
  onWriteClick?: () => void;
  onReportClick?: () => void;
  onBecomeMentor?: () => void;
};

export type ReviewsHeadProps = {
  ratingLabel: string | null;
  children?: ReactNode;
};

export type ProfileReviewCardProps = {
  review: ProfileReview;
};
