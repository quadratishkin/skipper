import type { PublicProfileService } from "../../../../api/profile";

export type ServiceFormErrors = {
  title?: string;
  description?: string;
  sessionsCount?: string;
  durationMinutes?: string;
  priceAmount?: string;
};

export type ServiceFormProps = {
  service?: PublicProfileService;
  onCancel: () => void;
  onSaved: (service: PublicProfileService) => void;
};
