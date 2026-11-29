import { useState } from "react";
import {
  RiArrowLeftSLine,
  RiAttachmentLine,
  RiCheckLine,
  RiUserLine,
} from "react-icons/ri";
import { toast } from "sonner";

import {
  downloadMentorApplicationAttachment,
  type AdminMentorApplicationCard,
  type MentorApplication,
  type MentorApplicationAttachment,
} from "../../../api/mentorApplications";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { formatDate } from "../../../utils/formatters";

type AdminApplicationDetailsProps = {
  application: MentorApplication;
  card: AdminMentorApplicationCard;
  ownedSkillIds: ReadonlySet<number>;
  isSubmitting: boolean;
  onBack: () => void;
  onToggleSkill: (skillId: number) => void;
  onStartReview: () => void;
  onApprove: () => void;
  onReject: () => void;
};

const formatMonth = (value: string): string => {
  if (!value) return "";

  const [year, month] = value.split("-");

  if (!year || !month) return value;

  return `${month}.${year}`;
};

const formatWorkPeriod = (item: MentorApplication["work_experience"][number]) =>
  `${formatMonth(item.start_date)} — ${
    item.end_date ? formatMonth(item.end_date) : "по настоящее время"
  }`;

const getInitials = (name: string, lastName: string): string =>
  `${name.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

export const AdminApplicationDetails = ({
  application,
  card,
  ownedSkillIds,
  isSubmitting,
  onBack,
  onToggleSkill,
  onStartReview,
  onApprove,
  onReject,
}: AdminApplicationDetailsProps) => {
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<
    number | null
  >(null);
  const isNew = application.status === "new";
  const isPending = application.status === "pending";
  const canReviewSkills = isNew || isPending;

  const handleDownloadAttachment = async (
    attachment: MentorApplicationAttachment,
  ) => {
    if (downloadingAttachmentId !== null) return;

    setDownloadingAttachmentId(attachment.id);

    try {
      await downloadMentorApplicationAttachment(attachment);
    } catch {
      toast.error("Не удалось скачать документ");
    } finally {
      setDownloadingAttachmentId(null);
    }
  };

  return (
    <div className="admin-application">
      <button
        type="button"
        className="admin-application__back"
        onClick={onBack}
      >
        <RiArrowLeftSLine size={20} aria-hidden="true" />К заявкам
      </button>

      <header className="admin-application__head">
        <h2 className="admin-application__title">
          {application.industry.name}
        </h2>
      </header>

      <section className="admin-application__author">
        <span className="admin-application__avatar" aria-hidden="true">
          {card.author.avatar_url ? (
            <img
              className="admin-application__avatar-image"
              src={card.author.avatar_url}
              alt=""
            />
          ) : card.author.name && card.author.last_name ? (
            getInitials(card.author.name, card.author.last_name)
          ) : (
            <RiUserLine size={22} aria-hidden="true" />
          )}
        </span>

        <div>
          <p className="admin-application__author-name">
            {[card.author.name, card.author.last_name]
              .filter(Boolean)
              .join(" ")}
          </p>
          <p className="admin-application__author-id">
            ID автора: {application.user_id}
            <span aria-hidden="true"> · </span>
            Дата рождения:{" "}
            {application.date_of_birth
              ? formatDate(application.date_of_birth)
              : "—"}
          </p>
        </div>
      </section>

      <section className="admin-application__section">
        <div className="admin-application__section-head">
          <h3>Навыки</h3>
          <span className="admin-application__section-note">
            Отмечено {ownedSkillIds.size} из {application.skills.length}
          </span>
        </div>

        <div className="admin-application__skills">
          {application.skills.map((skill) => {
            const isOwned = ownedSkillIds.has(skill.id);

            return (
              <label
                key={skill.id}
                className={`admin-application__skill${
                  isOwned ? " admin-application__skill--owned" : ""
                }${
                  canReviewSkills ? "" : " admin-application__skill--disabled"
                }`}
              >
                <input
                  type="checkbox"
                  className="visually-hidden"
                  checked={isOwned}
                  disabled={!canReviewSkills}
                  onChange={() => onToggleSkill(skill.id)}
                />
                <span
                  className="admin-application__skill-check"
                  aria-hidden="true"
                >
                  {isOwned && <RiCheckLine size={15} />}
                </span>
                <span className="admin-application__skill-name">
                  {skill.name}
                </span>
              </label>
            );
          })}
        </div>

        {canReviewSkills && (
          <p className="admin-application__hint">
            Снимите отметку, если кандидат не владеет навыком.
          </p>
        )}
      </section>

      <section className="admin-application__section">
        <h3>Комментарий автора</h3>
        <p className="admin-application__text">
          {application.applicant_comment || "Кандидат не оставил комментарий."}
        </p>
      </section>

      <section className="admin-application__section">
        <h3>Опыт работы</h3>

        {application.work_experience.length > 0 ? (
          <div className="admin-application__work-list">
            {application.work_experience.map((item, index) => (
              <article
                className="admin-application__work-item"
                key={`${item.company_name}-${item.position}-${index}`}
              >
                <div className="admin-application__work-head">
                  <div>
                    <h4>{item.company_name}</h4>
                    <p className="admin-application__work-position">
                      {item.position}
                    </p>
                  </div>
                  <span>{formatWorkPeriod(item)}</span>
                </div>

                {item.description && (
                  <p className="admin-application__work-text">
                    {item.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <DescriptionElem className="admin-application__empty">
            Кандидат не добавил опыт работы.
          </DescriptionElem>
        )}
      </section>

      <section className="admin-application__section">
        <h3>Документы</h3>

        {application.attachments.length > 0 ? (
          <div className="admin-application__attachments">
            {application.attachments.map((attachment) => (
              <button
                className="admin-application__attachment"
                key={attachment.id}
                type="button"
                onClick={() => void handleDownloadAttachment(attachment)}
                disabled={downloadingAttachmentId === attachment.id}
              >
                <RiAttachmentLine size={18} aria-hidden="true" />
                {downloadingAttachmentId === attachment.id
                  ? "Скачивание…"
                  : attachment.filename}
              </button>
            ))}
          </div>
        ) : (
          <DescriptionElem className="admin-application__empty">
            Документы не приложены.
          </DescriptionElem>
        )}
      </section>

      {application.comment && (
        <section className="admin-application__section">
          <h3>Комментарий администратора</h3>
          <p className="admin-application__text">{application.comment}</p>
        </section>
      )}

      {(isNew || isPending) && (
        <div className="admin-application__actions">
          {isNew && (
            <MainActiveButton
              type="button"
              onClick={onStartReview}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Открываем..." : "Взять на рассмотрение"}
            </MainActiveButton>
          )}

          {isPending && (
            <>
              <ExtraButton
                className="admin-application__reject"
                onClick={onReject}
                disabled={isSubmitting}
              >
                Отклонить
              </ExtraButton>
              <MainActiveButton
                type="button"
                onClick={onApprove}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Обрабатываем..." : "Принять"}
              </MainActiveButton>
            </>
          )}
        </div>
      )}
    </div>
  );
};
