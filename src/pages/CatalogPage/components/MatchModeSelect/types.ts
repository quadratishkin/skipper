export type MatchMode = "any" | "all";

export type MatchModeSelectProps = {
  value: MatchMode;
  onChange: (value: MatchMode) => void;
};
