import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

import {
  getMentors,
  getMentorsErrorMessage,
  mapMentorListItem,
} from "../../api/mentors";
import { ProfileOverview } from "../../components/ProfileOverview/ProfileOverview";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { getMentorPublicProfile } from "../../data/MentorProfileData";
import { getMockMentorById, USE_MOCK_MENTORS } from "../../data/MentorsData";
import { getMentorReviews } from "../../data/ReviewsData";
import type { Mentor } from "../../types/mentor";
import "../ProfilePage/ProfilePage.scss";
import "./MentorPage.scss";

export const MentorPage = () => {
  const { mentorId } = useParams();
  const [apiMentor, setApiMentor] = useState<Mentor | null>(null);
  const [isLoading, setIsLoading] = useState(!USE_MOCK_MENTORS);
  const [loadError, setLoadError] = useState<string | null>(null);
  const mentor = USE_MOCK_MENTORS ? getMockMentorById(mentorId) : apiMentor;

  useEffect(() => {
    window.scrollTo({ top: 0 });

    if (USE_MOCK_MENTORS) return;

    let isCancelled = false;

    const loadMentor = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const items = await getMentors();
        const item = items.find(
          (candidate) => String(candidate.id) === mentorId,
        );

        if (!isCancelled) {
          setApiMentor(item ? mapMentorListItem(item) : null);
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(getMentorsErrorMessage(error));
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadMentor();

    return () => {
      isCancelled = true;
    };
  }, [mentorId]);

  if (isLoading) {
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

  if (!mentor) {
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

  const profile = getMentorPublicProfile(mentor);

  return (
    <div className="profile profile--public">
      <div className="container">
        <div className="profile__layout profile__layout--public">
          <div className="profile__main">
            <ProfileOverview
              key={profile.id}
              profile={profile}
              reviews={getMentorReviews(mentor.id)}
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
