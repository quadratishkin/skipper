export type PublicProfileReference = {
  id: number;
  name: string;
};

export type PublicProfileWorkExperience = {
  company_name: string;
  position: string;
  start_date: string;
  end_date?: string | null;
  description?: string | null;
};

export type PublicProfileStats = {
  completed_sessions_count?: number;
  reviews_count?: number;
  rating_average?: number;
};

export type PublicProfileService = {
  id: number;
  title: string;
  description?: string | null;
  sessions_count?: number;
  session_duration_minutes?: number;
  /** Стоимость сессии в рублях */
  price_amount?: number;
  currency?: string;
  is_active?: boolean;
};

export type PublicMentorProfile = {
  headline?: string | null;
  about?: string | null;
  help_description?: string | null;
  skills?: PublicProfileReference[] | null;
  help_topics?: PublicProfileReference[] | null;
  industries?: PublicProfileReference[] | null;
  work_experience?: PublicProfileWorkExperience[] | null;
  accepting_new_clients?: boolean;
  stats?: PublicProfileStats | null;
  services?: PublicProfileService[] | null;
};

export type PublicProfile = {
  id: number;
  name: string;
  last_name: string;
  avatar_url?: string | null;
  is_online?: boolean;
  last_seen_at?: string | null;
  mentor_profile?: PublicMentorProfile | null;
};
