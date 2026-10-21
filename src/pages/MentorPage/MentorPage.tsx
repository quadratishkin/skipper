import { useEffect } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

import { getMentorPublicProfile } from "../../data/MentorProfilesData";
import { MENTORS_DATA } from "../../data/MentorsData";
import { ProfileOverview } from "../ProfilePage/ProfileOverview";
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
          <p className="mentor-page__not-found">Ментор не найден</p>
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
