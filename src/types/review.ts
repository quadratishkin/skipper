export type ReviewAuthor = {
  id: number;
  name: string;
  last_name: string;
  avatar_url: string | null;
};

export type ProfileReview = {
  id: number;
  mentor_id: number;
  author: ReviewAuthor;
  rating: number;
  text: string | null;
  created_at: string;
};
