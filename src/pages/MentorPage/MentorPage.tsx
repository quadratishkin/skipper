import { useParams } from "react-router";

import "./MentorPage.scss";
import { MENTORS_DATA } from "../../data/MentorsData";

export const MentorPage = () => {
  const { mentorId } = useParams();
  const mentor = MENTORS_DATA.find((item) => item.id === mentorId);

  return (
    <section className="mentor-page">
      <div className="container">
        {mentor ? (
          <div className="mentor-page__card">
            <h1 className="mentor-page__name">
              {mentor.firstName} {mentor.lastName}
            </h1>
          </div>
        ) : (
          <p className="mentor-page__not-found">Ментор не найден</p>
        )}
      </div>
    </section>
  );
};
