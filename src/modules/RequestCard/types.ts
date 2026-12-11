import type { HelpRequest } from "../../api/helpRequests";

export type RequestCardVariant = "my" | "search";

export type RequestCardProps = {
  request: HelpRequest;
  variant: RequestCardVariant;
  onEdit?: (requestId: number) => void;
  onDelete?: (requestId: number) => void;
  onClose?: (requestId: number) => void;
  onWrite?: (request: HelpRequest) => void;
};
