import type { StepData } from "../../types/step";

export type StepVariant = "process" | "become-expert";

export interface StepItemProps extends StepData {
  variant: StepVariant;
}
