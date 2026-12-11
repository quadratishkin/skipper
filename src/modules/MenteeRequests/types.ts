import type { HelpRequest } from "../../api/helpRequests";

export type MenteeRequestCardProps = {
  request: HelpRequest;
  onEdit: (requestId: number) => void;
  onDelete: (requestId: number) => void;
  onClose: (requestId: number) => void;
};
