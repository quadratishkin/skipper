import { useEffect } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

import { ProfileOverview } from "../../components/ProfileOverview/ProfileOverview";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { getMentorPublicProfile } from "../../data/MentorProfileData";
import { MENTORS_DATA } from "../../data/MentorsData";
import { getMentorReviews } from "../../data/ReviewsData";
import "./MentorPage.scss";

export const MentorPage = () => {
  const { mentorId } = useParams();
  const mentor = MENTORS_DATA.find((item) => item.id === mentorId);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [mentorId]);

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
              showReviewsSlider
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
