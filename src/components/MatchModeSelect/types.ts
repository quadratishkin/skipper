export type MatchMode = "any" | "all";

export interface MatchModeSelectProps {
  value: MatchMode;
  onChange: (value: MatchMode) => void;
}
