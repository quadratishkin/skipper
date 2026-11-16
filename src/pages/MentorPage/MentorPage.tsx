import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import {
  getUserProfile,
  getUserProfileErrorMessage,
  type PublicProfile,
} from "../../api/profile";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { ROUTES } from "../../constants/routes";
import { getMentorPublicProfile } from "../../data/MentorProfileData";
import { getMentorReviews } from "../../data/ReviewsData";
import { getMockMentorById, USE_MOCKS } from "../../mocks";
import { ProfileOverview } from "../../modules/ProfileOverview";
import "../ProfilePage/ProfilePage.scss";
import "./MentorPage.scss";

export const MentorPage = () => {
  const { mentorId } = useParams();
  const navigate = useNavigate();
  const profileId = Number(mentorId);
  const isValidProfileId =
    !USE_MOCKS && Number.isInteger(profileId) && profileId > 0;
  const [apiProfile, setApiProfile] = useState<PublicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(isValidProfileId);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mockMentor = USE_MOCKS ? getMockMentorById(mentorId) : null;
  const profile =
    USE_MOCKS && mockMentor
      ? getMentorPublicProfile(mockMentor)
      : isValidProfileId
        ? apiProfile
        : null;

  useEffect(() => {
    window.scrollTo({ top: 0 });

    if (!isValidProfileId) return;

    let isCancelled = false;

    const loadMentor = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const data = await getUserProfile(profileId);

        if (!isCancelled) {
          setApiProfile(data.mentor_profile ? data : null);
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(getUserProfileErrorMessage(error));
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadMentor();

    return () => {
      isCancelled = true;
    };
  }, [isValidProfileId, profileId]);

  if (isValidProfileId && isLoading) {
    return (
      <div className="profile">
        <div className="container">
          <DescriptionElem className="mentor-page__not-found">
            Загрузка ментора…
          </DescriptionElem>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="profile">
        <div className="container">
          <DescriptionElem className="mentor-page__not-found">
            {loadError}
          </DescriptionElem>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile">
        <div className="container">
          <DescriptionElem className="mentor-page__not-found">
            Ментор не найден
          </DescriptionElem>
        </div>
      </div>
    );
  }

  return (
    <div className="profile profile--public">
      <div className="container">
        <div className="profile__layout profile__layout--public">
          <div className="profile__main">
            <ProfileOverview
              key={profile.id}
              profile={profile}
              reviews={
                USE_MOCKS && mockMentor
                  ? getMentorReviews(mockMentor.id)
                  : (profile.mentor_profile?.reviews ?? [])
              }
              isGuest
              onWriteClick={() =>
                navigate(ROUTES.messenger, {
                  state: {
                    draftMentor: {
                      id: profile.id,
                      name: [profile.name, profile.last_name]
                        .filter(Boolean)
                        .join(" "),
                    },
                  },
                })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
