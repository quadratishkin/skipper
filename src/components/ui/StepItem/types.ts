import type { StepData } from "../../../types/step";

export type StepVariant = "process" | "become-expert";

export type StepItemProps = StepData & {
  variant: StepVariant;
};
