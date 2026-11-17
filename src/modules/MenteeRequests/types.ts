import type { MenteeRequest } from "../../data/MenteeRequestsData";

export type MenteeRequestCardProps = {
  request: MenteeRequest;
  onEdit: (requestId: string) => void;
  onDelete: (requestId: string) => void;
};
