import { useEffect, useState } from "react";
import {
  RiArrowLeftSLine,
  RiAttachmentLine,
  RiCheckLine,
  RiFileAddLine,
  RiSubtractLine,
  RiTimeLine,
} from "react-icons/ri";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import "./MentorApplicationDetailsPage.scss";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  downloadMentorApplicationAttachment,
  getMentorApplication,
  type MentorApplication,
  type MentorApplicationAttachment,
  type MentorApplicationStatus,
} from "../../api/mentorApplications";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { ROUTES } from "../../constants/routes";
import { USE_MOCKS } from "../../mocks";
import { getMentorApplicationById } from "../../mocks/mentorApplications";
import { PROFILE_MENTOR_REQUESTS } from "../../mocks/profileData";
import { formatDate } from "../../utils/formatters";
import { MENTOR_REQUEST_STATUS_LABELS } from "../ProfilePage/consts";

type WorkExperienceView = {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrentJob: boolean;
  experience: string;
};

type AttachmentView = {
  id: string;
  filename: string;
  attachment?: MentorApplicationAttachment;
};

type MentorApplicationView = {
  id: number;
  industry: string;
  status: MentorApplicationStatus;
  birthDate?: string;
  skills: string[];
  generalExperience?: string;
  workExperiences: WorkExperienceView[];
  attachments: AttachmentView[];
  applicantComment?: string;
  adminComment?: string;
  createdAt?: string;
};

const formatMonth = (value: string): string => {
  if (!value) return "";

  const [year, month] = value.split("-");

  if (!year || !month) return value;

  return `${month}.${year}`;
};

const formatWorkPeriod = (item: WorkExperienceView): string => {
  const start = formatMonth(item.startDate);
  const end = item.isCurrentJob
    ? "по настоящее время"
    : formatMonth(item.endDate);

  if (!start) return end;
  if (!end) return start;

  return `${start} — ${end}`;
};

const toWorkExperienceView = (
  id: string,
  company: string,
  position: string,
  startDate: string,
  endDate: string | null,
  description: string | null,
): WorkExperienceView => ({
  id,
  company,
  position,
  startDate,
  endDate: endDate ?? "",
  isCurrentJob: !endDate,
  experience: description ?? "",
});

const toApplicationView = (
  application: MentorApplication,
): MentorApplicationView => ({
  id: application.id,
  industry: application.industry.name,
  status: application.status,
  birthDate: application.date_of_birth ?? undefined,
  skills: application.skills.map((skill) => skill.name),
  generalExperience: application.applicant_comment ?? undefined,
  workExperiences: application.work_experience.map((item, index) =>
    toWorkExperienceView(
      `api-experience-${index}`,
      item.company_name,
      item.position,
      item.start_date,
      item.end_date,
      item.description,
    ),
  ),
  attachments: application.attachments.map((attachment) => ({
    id: String(attachment.id),
    filename: attachment.filename,
    attachment,
  })),
  applicantComment: application.applicant_comment ?? undefined,
  adminComment: application.comment ?? undefined,
  createdAt: application.created_at,
});

const getMockApplicationView = (
  applicationId: number,
): MentorApplicationView | null => {
  const draft = getMentorApplicationById(String(applicationId));
  const request = PROFILE_MENTOR_REQUESTS.find(
    (item) => item.id === applicationId,
  );

  if (!draft || !request) return null;

  return {
    id: draft.id,
    industry: draft.industry,
    status: request.status,
    birthDate: draft.birthDate,
    skills: draft.skills,
    generalExperience: request.applicantComment ?? draft.generalExperience,
    workExperiences: draft.workExperiences,
    attachments: draft.fileName
      ? [
          {
            id: "mock-attachment",
            filename: draft.fileName,
            attachment: {
              id: 0,
              filename: draft.fileName,
              content_type: "text/plain",
              size_bytes: 18,
              download_url: `data:text/plain;charset=utf-8,${encodeURIComponent(
                `Демо-документ заявки №${draft.id}`,
              )}`,
            },
          },
        ]
      : [],
    applicantComment: request.applicantComment,
    adminComment: request.adminComment,
  };
};

const getStatusIcon = (status: MentorApplicationStatus) => {
  switch (status) {
    case "approved":
      return <RiCheckLine size={14} aria-hidden="true" />;
    case "rejected":
      return <RiSubtractLine size={14} aria-hidden="true" />;
    case "new":
      return <RiFileAddLine size={14} aria-hidden="true" />;
    default:
      return <RiTimeLine size={14} aria-hidden="true" />;
  }
};

const goBackToRequests = (navigate: ReturnType<typeof useNavigate>) => {
  navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
};

export const MentorApplicationDetailsPage = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const navigate = useNavigate();
  const numericId = Number(applicationId);
  const isValidId = Number.isInteger(numericId) && numericId > 0;
  const [application, setApplication] = useState<MentorApplicationView | null>(
    () => (USE_MOCKS && isValidId ? getMockApplicationView(numericId) : null),
  );
  const [isLoading, setIsLoading] = useState(!USE_MOCKS && isValidId);
  const [error, setError] = useState<string | null>(
    isValidId ? null : "Некорректный ID заявки",
  );
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<
    string | null
  >(null);

  const handleDownloadAttachment = async (attachment: AttachmentView) => {
    if (!attachment.attachment || downloadingAttachmentId !== null) return;

    setDownloadingAttachmentId(attachment.id);

    try {
      await downloadMentorApplicationAttachment(attachment.attachment);
    } catch {
      toast.error("Не удалось скачать документ");
    } finally {
      setDownloadingAttachmentId(null);
    }
  };

  useEffect(() => {
    if (USE_MOCKS || !isValidId) return;

    let isCancelled = false;

    const loadApplication = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getMentorApplication(numericId);

        if (!isCancelled) {
          setApplication(toApplicationView(result));
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить заявку"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadApplication();

    return () => {
      isCancelled = true;
    };
  }, [isValidId, numericId]);

  if (isLoading) {
    return (
      <div className="mentor-application-details">
        <div className="container">
          <div className="mentor-application-details__wrapper">
            <DescriptionElem className="mentor-application-details__empty">
              Загрузка заявки…
            </DescriptionElem>
          </div>
        </div>
      </div>
    );
  }

  if (!application || error) {
    return (
      <div className="mentor-application-details">
        <div className="container">
          <div className="mentor-application-details__wrapper">
            <DescriptionElem className="mentor-application-details__empty">
              {error ?? "Заявка не найдена"}
            </DescriptionElem>
            <button
              type="button"
              className="mentor-application-details__back"
              onClick={() => goBackToRequests(navigate)}
            >
              <RiArrowLeftSLine size={20} aria-hidden="true" />К заявкам
            </button>
          </div>
        </div>
      </div>
    );
  }

  const adminComment = application.adminComment?.trim();
  const isRejected = application.status === "rejected";
  const isEditable =
    application.status === "new" || application.status === "rejected";

  return (
    <div className="mentor-application-details">
      <div className="container">
        <div className="mentor-application-details__wrapper">
          <button
            type="button"
            className="mentor-application-details__back"
            onClick={() => goBackToRequests(navigate)}
          >
            <RiArrowLeftSLine size={20} aria-hidden="true" />К заявкам
          </button>

          <header className="mentor-application-details__head">
            <div>
              <p className="mentor-application-details__eyebrow">
                Заявка на менторство
              </p>
              <h1 className="mentor-application-details__title">
                {application.industry}
              </h1>
            </div>

            <span
              className={`mentor-application-details__status mentor-application-details__status--${application.status}`}
            >
              {getStatusIcon(application.status)}
              {MENTOR_REQUEST_STATUS_LABELS[application.status]}
            </span>
          </header>

          {isRejected && (
            <section className="mentor-application-details__problem">
              <h2 className="mentor-application-details__problem-title">
                Что неверно
              </h2>
              <p className="mentor-application-details__problem-text">
                {adminComment || "Администратор не оставил комментарий."}
              </p>
            </section>
          )}

          <dl className="mentor-application-details__facts">
            <div className="mentor-application-details__fact">
              <dt>Отрасль</dt>
              <dd>{application.industry}</dd>
            </div>
            {application.birthDate && (
              <div className="mentor-application-details__fact">
                <dt>Дата рождения</dt>
                <dd>{formatDate(application.birthDate)}</dd>
              </div>
            )}
            <div className="mentor-application-details__fact">
              <dt>Статус</dt>
              <dd>{MENTOR_REQUEST_STATUS_LABELS[application.status]}</dd>
            </div>
            {application.createdAt && (
              <div className="mentor-application-details__fact">
                <dt>Дата подачи</dt>
                <dd>{formatDate(application.createdAt)}</dd>
              </div>
            )}
          </dl>

          <section className="mentor-application-details__section">
            <h2>Навыки</h2>
            <ul className="mentor-application-details__chips">
              {application.skills.map((skill) => (
                <li className="mentor-application-details__chip" key={skill}>
                  {skill}
                </li>
              ))}
            </ul>
          </section>

          {application.generalExperience && (
            <section className="mentor-application-details__section">
              <h2>Общий опыт</h2>
              <p className="mentor-application-details__text">
                {application.generalExperience}
              </p>
            </section>
          )}

          {application.workExperiences.length > 0 && (
            <section className="mentor-application-details__section">
              <h2>Опыт работы</h2>
              <div className="mentor-application-details__work-list">
                {application.workExperiences.map((item) => (
                  <article
                    className="mentor-application-details__work-item"
                    key={item.id}
                  >
                    <div className="mentor-application-details__work-head">
                      <div>
                        <h3>{item.company}</h3>
                        <p>{item.position}</p>
                      </div>
                      <span>{formatWorkPeriod(item)}</span>
                    </div>
                    {item.experience && (
                      <p className="mentor-application-details__work-text">
                        {item.experience}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {application.attachments.length > 0 && (
            <section className="mentor-application-details__section">
              <h2>Файлы</h2>
              <div className="mentor-application-details__attachments">
                {application.attachments.map((attachment) => (
                  <button
                    type="button"
                    className="mentor-application-details__attachment"
                    key={attachment.id}
                    onClick={() => void handleDownloadAttachment(attachment)}
                    disabled={downloadingAttachmentId === attachment.id}
                  >
                    <RiAttachmentLine size={18} aria-hidden="true" />
                    {downloadingAttachmentId === attachment.id
                      ? "Скачивание..."
                      : attachment.filename}
                  </button>
                ))}
              </div>
            </section>
          )}

          {!isRejected && adminComment && (
            <section className="mentor-application-details__section">
              <h2>Комментарий администратора</h2>
              <p className="mentor-application-details__text">{adminComment}</p>
            </section>
          )}

          {isEditable && (
            <div className="mentor-application-details__actions">
              <button
                type="button"
                className="mentor-application-details__edit"
                onClick={() =>
                  navigate(ROUTES.editMentorApplication(application.id))
                }
              >
                Редактировать заявку
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
