import { PROFILE_PUBLIC_MOCK } from "./profileData";
import type {
  ProfileContact,
  PublicProfile,
  UpdateMentorProfilePayload,
} from "../api/profile";

let profile: PublicProfile = {
  ...PROFILE_PUBLIC_MOCK,
  contacts: PROFILE_PUBLIC_MOCK.contacts?.map((contact) => ({ ...contact })),
  mentor_profile: PROFILE_PUBLIC_MOCK.mentor_profile
    ? { ...PROFILE_PUBLIC_MOCK.mentor_profile }
    : null,
};

const cloneProfile = (): PublicProfile => ({
  ...profile,
  contacts: profile.contacts?.map((contact) => ({ ...contact })) ?? null,
  mentor_profile: profile.mentor_profile ? { ...profile.mentor_profile } : null,
});

const OTHER_PUBLIC_PROFILES: Record<number, PublicProfile> = {
  2: {
    id: 2,
    name: "Анна",
    last_name: "Смирнова",
    avatar_url: null,
    is_online: true,
    last_seen_at: null,
    mentor_profile: null,
  },
  3: {
    id: 3,
    name: "Михаил",
    last_name: "Орлов",
    avatar_url: null,
    is_online: false,
    last_seen_at: null,
    mentor_profile: null,
  },
  4: {
    id: 4,
    name: "Екатерина",
    last_name: "Волкова",
    avatar_url: null,
    is_online: false,
    last_seen_at: null,
    mentor_profile: null,
  },
};

export const getMockPublicProfile = (id: number): PublicProfile =>
  OTHER_PUBLIC_PROFILES[id] ? { ...OTHER_PUBLIC_PROFILES[id] } : cloneProfile();

export const updateMockPublicProfile = (
  payload: UpdateMentorProfilePayload,
): PublicProfile => {
  profile = {
    ...profile,
    mentor_profile: {
      ...profile.mentor_profile,
      ...payload.mentor_profile,
    },
  };

  return cloneProfile();
};

export const updateMockContacts = (
  contacts: ProfileContact[],
): PublicProfile => {
  profile = {
    ...profile,
    contacts: contacts.map((contact) => ({ ...contact })),
  };

  return cloneProfile();
};
