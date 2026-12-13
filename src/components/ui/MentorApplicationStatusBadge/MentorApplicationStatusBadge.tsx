import {
  RiCheckLine,
  RiFileAddLine,
  RiSubtractLine,
  RiTimeLine,
} from "react-icons/ri";

import type { MentorApplicationStatus } from "../../../api/mentorApplications";
import { MENTOR_APPLICATION_STATUS_LABELS } from "../../../constants/mentorApplication";
import "./MentorApplicationStatusBadge.scss";

const STATUS_ICONS = {
  new: RiFileAddLine,
  pending: RiTimeLine,
  approved: RiCheckLine,
  rejected: RiSubtractLine,
} satisfies Record<MentorApplicationStatus, typeof RiFileAddLine>;

type MentorApplicationStatusBadgeProps = {
  status: MentorApplicationStatus;
  size?: "sm" | "md";
  showIcon?: boolean;
  className?: string;
};

export const MentorApplicationStatusBadge = ({
  status,
  size = "md",
  showIcon = false,
  className,
}: MentorApplicationStatusBadgeProps) => {
  const label = MENTOR_APPLICATION_STATUS_LABELS[status];
  const Icon = STATUS_ICONS[status];
  const classNames = [
    "mentor-status",
    `mentor-status--${status}`,
    `mentor-status--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classNames} title={label} aria-label={label}>
      {showIcon && (
        <Icon className="mentor-status__icon" size={14} aria-hidden="true" />
      )}
      <span className="mentor-status__label">{label}</span>
    </span>
  );
};
