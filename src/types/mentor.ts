export type Mentor = {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  rating: number;
  reviewsCount?: number;
  completedWorks: number;
  industries: string[];
  skills: string[];
};
