import { useEffect, useState } from "react";
import {
  RiCheckLine,
  RiCloseLine,
  RiFileAddLine,
  RiPencilLine,
  RiSubtractLine,
  RiTimeLine,
} from "react-icons/ri";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { MENTOR_REQUEST_STATUS_LABELS } from "./consts";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  deleteMentorApplication,
  getMentorApplications,
  type MentorApplication,
  type MentorApplicationStatus,
} from "../../api/mentorApplications";
import { ConfirmActionModal } from "../../components/ui/ConfirmActionModal/ConfirmActionModal";
import { StepItem } from "../../components/ui/StepItem/StepItem";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { BECOME_EXPERT_STEPS } from "../../data/BecomeExpertData";
import { USE_MOCKS } from "../../mocks";
import { PROFILE_MENTOR_REQUESTS } from "../../mocks/profileData";
import { toMentorApplicationFormState } from "../../utils/mentorApplication";
import "./ProfileMentorshipTab.scss";

type MentorRequestRow = {
  id: number;
  industry: string;
  status: MentorApplicationStatus;
  application?: MentorApplication;
};

const canEditMentorRequest = (status: MentorApplicationStatus): boolean =>
  status === "new" || status === "rejected";

export const ProfileMentorshipTab = () => {
  const navigate = useNavigate();
  const [mentorRequests, setMentorRequests] = useState<MentorRequestRow[]>(
    () => (USE_MOCKS ? PROFILE_MENTOR_REQUESTS : []),
  );
  const [isLoading, setIsLoading] = useState(!USE_MOCKS);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MentorRequestRow | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (USE_MOCKS) return;

    let isCancelled = false;

    const loadMentorRequests = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const items = await getMentorApplications();

        if (!isCancelled) {
          setMentorRequests(
            items.map((application) => ({
              id: application.id,
              industry: application.industry.name,
              status: application.status,
              application,
            })),
          );
        }
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить заявки"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadMentorRequests();

    return () => {
      isCancelled = true;
    };
  }, []);

  const handleEditRequest = (request: MentorRequestRow) => {
    if (!canEditMentorRequest(request.status)) return;

    if (!USE_MOCKS && !request.application) {
      toast.error("Не удалось загрузить заявку для редактирования");
      return;
    }

    navigate(ROUTES.editMentorApplication(request.id), {
      state: request.application
        ? toMentorApplicationFormState(request.application)
        : undefined,
    });
  };

  const handleOpenRequest = (request: MentorRequestRow) => {
    navigate(ROUTES.mentorApplicationDetails(request.id));
  };

  const handleDeleteRequest = (request: MentorRequestRow) => {
    setDeleteTarget(request);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);

    try {
      if (!USE_MOCKS) {
        await deleteMentorApplication(deleteTarget.id);
      }

      setMentorRequests((prev) =>
        prev.filter((item) => item.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
      toast.success(
        USE_MOCKS ? "Заявка удалена (демо-режим)" : "Заявка удалена",
      );
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(requestError, "Не удалось удалить заявку"),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="profile-tab-content">
      <div className="profile-page-head">
        <TitleElem level={1} className="profile-page-head__title">
          Менторство
        </TitleElem>
      </div>

      <section className="profile-section" aria-label="Мои заявки на ментора">
        <div className="profile-requests">
          <div className="profile-requests__head" aria-hidden="true">
            <span>Отрасль</span>
            <span>Статус</span>
            <span>Действия</span>
          </div>

          {isLoading ? (
            <DescriptionElem className="profile-requests__empty">
              Загрузка заявок…
            </DescriptionElem>
          ) : error ? (
            <DescriptionElem className="profile-requests__empty">
              {error}
            </DescriptionElem>
          ) : mentorRequests.length > 0 ? (
            mentorRequests.map((request) => {
              const applicantComment =
                request.application?.applicant_comment?.trim();
              const adminComment = request.application?.comment?.trim();

              return (
                <div
                  className="profile-requests__row profile-requests__row--clickable"
                  key={request.id}
                  role="link"
                  tabIndex={0}
                  title="Открыть заявку"
                  onClick={() => handleOpenRequest(request)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;

                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleOpenRequest(request);
                    }
                  }}
                >
                  <span className="profile-requests__industry">
                    {request.industry}
                  </span>

                  <span
                    className={`profile-requests__status profile-requests__status--${request.status}`}
                    title={MENTOR_REQUEST_STATUS_LABELS[request.status]}
                    aria-label={MENTOR_REQUEST_STATUS_LABELS[request.status]}
                  >
                    <span
                      className="profile-requests__status-icon"
                      aria-hidden="true"
                    >
                      {request.status === "approved" ? (
                        <RiCheckLine size={14} />
                      ) : request.status === "rejected" ? (
                        <RiSubtractLine size={14} />
                      ) : request.status === "new" ? (
                        <RiFileAddLine size={14} />
                      ) : (
                        <RiTimeLine size={14} />
                      )}
                    </span>
                    <span className="profile-requests__status-label">
                      {MENTOR_REQUEST_STATUS_LABELS[request.status]}
                    </span>
                  </span>

                  <div className="profile-requests__actions">
                    {canEditMentorRequest(request.status) && (
                      <button
                        type="button"
                        className="profile-requests__action profile-requests__action--edit"
                        onClick={(event) => {
                          event.stopPropagation();
                          void handleEditRequest(request);
                        }}
                        title="Редактировать заявку"
                        aria-label="Редактировать заявку"
                      >
                        <RiPencilLine size={16} aria-hidden="true" />
                        <span className="profile-requests__action-label">
                          Редактировать
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="profile-requests__action profile-requests__action--delete"
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleDeleteRequest(request);
                      }}
                      title="Удалить заявку"
                      aria-label="Удалить заявку"
                    >
                      <RiCloseLine size={16} aria-hidden="true" />
                      <span className="profile-requests__action-label">
                        Удалить
                      </span>
                    </button>
                  </div>

                  {(applicantComment || adminComment) && (
                    <div className="profile-requests__details">
                      {applicantComment && (
                        <p className="profile-requests__detail">
                          <span className="profile-requests__detail-label">
                            Опыт:
                          </span>{" "}
                          {applicantComment}
                        </p>
                      )}

                      {adminComment && (
                        <p className="profile-requests__detail profile-requests__detail--admin">
                          <span className="profile-requests__detail-label">
                            {request.status === "rejected"
                              ? "Причина отказа:"
                              : "Комментарий администратора:"}
                          </span>{" "}
                          {adminComment}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <DescriptionElem className="profile-requests__empty">
              Заявок на ментора пока нет.
            </DescriptionElem>
          )}
        </div>
      </section>

      <section className="profile-section profile-expert">
        <div className="profile-expert__panel">
          <TitleElem level={2} className="profile-expert__title">
            Как стать экспертом
          </TitleElem>

          <ol className="profile-expert__list">
            {BECOME_EXPERT_STEPS.map((step) => (
              <StepItem key={step.number} variant="become-expert" {...step} />
            ))}
          </ol>

          <DescriptionElem className="profile-expert__note">
            Работаете в нескольких сферах? Для каждой можно подать отдельную
            заявку.
          </DescriptionElem>
        </div>

        <button
          type="button"
          className="profile-expert__btn"
          onClick={() => navigate(ROUTES.mentorApplication)}
        >
          Стать специалистом
        </button>
      </section>

      {deleteTarget && (
        <ConfirmActionModal
          title="Удалить заявку?"
          description={
            deleteTarget.status === "approved"
              ? "Принятая заявка будет удалена, подтверждение направления снимется. Это действие нельзя отменить."
              : "Заявка будет удалена без возможности восстановления."
          }
          confirmText={deleteTarget.industry}
          inputLabel="Название отрасли"
          submitLabel="Удалить заявку"
          pendingLabel="Удаление..."
          isSubmitting={isDeleting}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}
    </div>
  );
};
