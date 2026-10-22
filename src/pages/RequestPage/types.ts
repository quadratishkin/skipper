interface WorkExperience {
  startAt: string;
  endAt: string;
  placeWork: string;
  worker: string;
  description: string;
}

export interface RequestRecord {
  id: string;
  industry: string;
  skills?: string[];
  work?: WorkExperience[];
}

export type SkillState = "plus" | "minus" | null;

export type SkillStatesMap = Record<string, SkillState>;
export type ActiveSkillState = Exclude<SkillState, null>;
