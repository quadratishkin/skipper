import type { MenteeRequest } from "../../data/MenteeRequestsData";

export type MenteeRequestCardProps = {
  request: MenteeRequest;
  onEdit: (requestId: string) => void;
  onDelete: (requestId: string) => void;
};

export type MenteeRequestsTabProps = {
  requests: MenteeRequest[];
  onCreate: () => void;
  onEdit: (requestId: string) => void;
  onDelete: (requestId: string) => void;
};
