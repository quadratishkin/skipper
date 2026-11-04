import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

import {
  getUserProfile,
  getUserProfileErrorMessage,
  type PublicProfile,
} from "../../api/profile";
import { ProfileOverview } from "../../components/ProfileOverview/ProfileOverview";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { getMentorPublicProfile } from "../../data/MentorProfileData";
import { getMockMentorById, USE_MOCK_MENTORS } from "../../data/MentorsData";
import { getMentorReviews } from "../../data/ReviewsData";
import "../ProfilePage/ProfilePage.scss";
import "./MentorPage.scss";

export const MentorPage = () => {
  const { mentorId } = useParams();
  const profileId = Number(mentorId);
  const isValidProfileId =
    !USE_MOCK_MENTORS && Number.isInteger(profileId) && profileId > 0;
  const [apiProfile, setApiProfile] = useState<PublicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(isValidProfileId);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mockMentor = USE_MOCK_MENTORS ? getMockMentorById(mentorId) : null;
  const profile =
    USE_MOCK_MENTORS && mockMentor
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
                USE_MOCK_MENTORS && mockMentor
                  ? getMentorReviews(mockMentor.id)
                  : []
              }
              isGuest
              onWriteClick={() =>
                toast.info(
                  "Чат с ментором появится после подключения мессенджера",
                )
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
