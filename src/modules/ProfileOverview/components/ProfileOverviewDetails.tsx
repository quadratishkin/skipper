import type { PublicMentorProfile } from "../../../api/profile";
import { ContentBlock } from "../../../components/ui/ContentBlock/ContentBlock";
import { MarkdownText } from "../../../components/ui/MarkdownText/MarkdownText";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { formatWorkPeriod } from "../../../utils/formatters";

type ProfileOverviewDetailsProps = {
  mentorProfile?: PublicMentorProfile | null;
};

export const ProfileOverviewDetails = ({
  mentorProfile,
}: ProfileOverviewDetailsProps) => {
  const aboutText = mentorProfile?.about?.trim() ?? "";

  const expertiseGroups = mentorProfile
    ? [
        {
          title: "Отрасли",
          items: (mentorProfile.industries ?? []).map((item) => item.name),
        },
        {
          title: "Темы помощи",
          items: mentorProfile.help_topics ?? [],
        },
        {
          title: "Навыки",
          items: (mentorProfile.skills ?? []).map((item) => item.name),
        },
      ]
        .map((group) => ({
          ...group,
          items: group.items.map((item) => item.trim()).filter(Boolean),
        }))
        .filter((group) => group.items.length > 0)
    : [];

  const workExperience = (mentorProfile?.work_experience ?? []).filter(
    (job) =>
      job.company_name?.trim() ||
      job.position?.trim() ||
      job.description?.trim(),
  );

  const hasProfileDetails =
    aboutText !== "" || expertiseGroups.length > 0 || workExperience.length > 0;

  if (!hasProfileDetails) return null;

  return (
    <ContentBlock className="profile-details">
      {aboutText && (
        <section className="profile-details__section" aria-label="О себе">
          <TitleElem level={2} className="profile-block__title">
            О себе
          </TitleElem>

          <div className="profile-block__text">
            <MarkdownText source={aboutText} />
          </div>
        </section>
      )}

      {expertiseGroups.length > 0 && (
        <section className="profile-details__section" aria-label="Экспертиза">
          <TitleElem level={2} className="profile-block__title">
            Экспертиза
          </TitleElem>

          <div className="profile-expertise">
            {expertiseGroups.map((group) => (
              <div className="profile-expertise__group" key={group.title}>
                <TitleElem level={3} className="profile-expertise__label">
                  {group.title}
                </TitleElem>

                <ul className="profile-tags">
                  {group.items.map((item, index) => (
                    <li
                      className="profile-tags__item"
                      key={`${group.title}-${index}`}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {workExperience.length > 0 && (
        <section className="profile-details__section" aria-label="Опыт работы">
          <TitleElem level={2} className="profile-block__title">
            Опыт работы
          </TitleElem>

          <div className="profile-work">
            {workExperience.map((job, index) => {
              const period = formatWorkPeriod(job.start_date, job.end_date);

              return (
                <article
                  className="profile-work__item"
                  key={`${job.company_name}-${job.start_date}-${index}`}
                >
                  <span className="profile-work__dot" aria-hidden="true" />

                  <div className="profile-work__content">
                    {(job.company_name?.trim() || period) && (
                      <div className="profile-work__head">
                        {job.company_name?.trim() && (
                          <TitleElem level={3} className="profile-work__place">
                            {job.company_name}
                          </TitleElem>
                        )}

                        {period && (
                          <span className="profile-work__period">{period}</span>
                        )}
                      </div>
                    )}

                    {job.position?.trim() && (
                      <DescriptionElem className="profile-work__role">
                        {job.position}
                      </DescriptionElem>
                    )}

                    {job.description?.trim() && (
                      <div className="profile-work__description">
                        <MarkdownText source={job.description} />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </ContentBlock>
  );
};
