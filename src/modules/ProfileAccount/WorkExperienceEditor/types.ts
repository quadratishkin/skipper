import type { PublicProfileWorkExperience } from "../../../api/profile";

export type WorkExperienceEditorProps = {
  items: PublicProfileWorkExperience[];
  onChange: (items: PublicProfileWorkExperience[]) => void;
};
