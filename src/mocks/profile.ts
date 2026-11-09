import type { PublicProfile, UpdateMentorProfilePayload } from "../api/profile";
import { PROFILE_PUBLIC_MOCK } from "../data/ProfileData";

let profile: PublicProfile = {
  ...PROFILE_PUBLIC_MOCK,
  mentor_profile: PROFILE_PUBLIC_MOCK.mentor_profile
    ? { ...PROFILE_PUBLIC_MOCK.mentor_profile }
    : null,
};

const cloneProfile = (): PublicProfile => ({
  ...profile,
  mentor_profile: profile.mentor_profile ? { ...profile.mentor_profile } : null,
});

export const getMockPublicProfile = (_id: number): PublicProfile =>
  cloneProfile();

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
