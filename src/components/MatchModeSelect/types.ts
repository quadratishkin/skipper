export type MatchMode = "any" | "all";

export interface IMatchModeSelect {
  value: MatchMode;
  onChange: (value: MatchMode) => void;
}
