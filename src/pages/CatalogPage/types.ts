export interface IMentor {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  rating: number;
  completedWorks: number;
  industries: string[];
  skills: string[];
}
