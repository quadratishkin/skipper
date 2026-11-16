import type { PublicProfileService } from "../../../api/profile";

export type ServiceCardProps = {
  service: PublicProfileService;
  onEdit?: (service: PublicProfileService) => void;
  onDelete?: (service: PublicProfileService) => void;
};
