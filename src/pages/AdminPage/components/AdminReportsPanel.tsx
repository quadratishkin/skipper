import { useEffect, useRef, useState } from "react";
import { RiArrowLeftSLine, RiInboxLine } from "react-icons/ri";
import { Link } from "react-router";
import { toast } from "sonner";

import { AdminDisputeChats } from "./AdminDisputeChats";
import { AdminReportReview } from "./AdminReportReview";
import { ReportDecisionModal } from "./ReportDecisionModal";
import {
  claimAdminDispute,
  getAdminDisputeByConsultation,
} from "../../../api/disputes";
import { updateAdminModeration } from "../../../api/moderation";
import {
  getAdminReport,
  getAdminReportErrorMessage,
  getAdminReportsByTargets,
  updateAdminReport,
  type AdminReport,
  type AdminReportListItem,
  type ReportDecisionAction,
  type ReportDecisionInput,
  type ReportStatus,
  type ReportTargetType,
} from "../../../api/reports";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { ROUTES } from "../../../constants/routes";
import { MODERATION_REASON_MAX_LENGTH } from "../../../constants/values";
import { formatDateTime } from "../../../utils/formatters";
import "./AdminReportsPanel.scss";

const STATUS_LABELS: Record<ReportStatus, string> = {
  new: "Новое",
  in_review: "На рассмотрении",
  closed: "Закрыто",
};

const TARGET_LABELS: Record<ReportTargetType, string> = {
  profile: "Профиль",
  article: "Статья",
  review: "Отзыв",
  consultation: "Консультация",
};

const DECISION_LABELS: Record<ReportDecisionAction, string> = {
  dismiss: "Обращение отклонено",
  reset_profile_fields: "Сброшены поля профиля",
  hide_profile: "Профиль скрыт",
  hide_article: "Статья скрыта",
  hide_review: "Отзыв скрыт",
  request_article_edit: "Запрошено редактирование статьи",
  request_refund: "Запрошен возврат",
};

const getTargetLabel = (type: ReportTargetType, id: number): string =>
  `${TARGET_LABELS[type]} ${id}`;

const getDecisionLabel = (
  action: ReportDecisionAction,
  isDisputes: boolean,
): string =>
  action === "dismiss" && isDisputes
    ? "Спор отклонён"
    : DECISION_LABELS[action];

const formatReportNumber = (id: number): string => String(id).padStart(6, "0");

export type AdminReportsPanelMode = "reports" | "disputes";

type AdminReportsPanelProps = {
  mode: AdminReportsPanelMode;
};

export const AdminReportsPanel = ({ mode }: AdminReportsPanelProps) => {
  const isDisputes = mode === "disputes";
  const entityLabel = isDisputes ? "Спор" : "Обращение";
  const backLabel = isDisputes ? "К спорам" : "К обращениям";
  const [reports, setReports] = useState<AdminReportListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [report, setReport] = useState<AdminReport | null>(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [isTakingToWork, setIsTakingToWork] = useState(false);
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isDeciding, setIsDeciding] = useState(false);
  const detailsRequestRef = useRef(0);

  useEffect(() => {
    let isCancelled = false;

    const loadReports = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const items = await getAdminReportsByTargets(
          isDisputes ? ["consultation"] : ["profile", "article", "review"],
        );

        if (!isCancelled) setReports(items);
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getAdminReportErrorMessage(
              requestError,
              isDisputes
                ? "Не удалось загрузить споры."
                : "Не удалось загрузить обращения.",
            ),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadReports();

    return () => {
      isCancelled = true;
    };
  }, [isDisputes]);

  const closeDetails = () => {
    detailsRequestRef.current += 1;
    setSelectedId(null);
    setReport(null);
    setDetailsError(null);
    setIsDetailsLoading(false);
  };

  const handleTakeToWork = async () => {
    if (!report || isTakingToWork) return;

    setIsTakingToWork(true);

    try {
      if (report.target_type === "consultation") {
        const dispute = await getAdminDisputeByConsultation(report.target_id);

        if (
          dispute &&
          dispute.status === "open" &&
          dispute.admin_id === undefined
        ) {
          await claimAdminDispute(dispute.id);
        }
      }

      const updatedReport = await updateAdminReport(report.id, {
        status: "in_review",
      });

      setReport(updatedReport);
      setReports((current) =>
        current.map((item) =>
          item.id === updatedReport.id
            ? { ...item, status: updatedReport.status }
            : item,
        ),
      );
      toast.success(
        isDisputes ? "Спор взят в работу" : "Обращение взято в работу",
      );
    } catch (requestError) {
      toast.error(
        getAdminReportErrorMessage(
          requestError,
          isDisputes
            ? "Не удалось взять спор в работу"
            : "Не удалось взять обращение в работу",
        ),
      );
    } finally {
      setIsTakingToWork(false);
    }
  };

  const openReport = async (item: AdminReportListItem) => {
    const requestId = detailsRequestRef.current + 1;

    detailsRequestRef.current = requestId;
    setSelectedId(item.id);
    setReport(null);
    setDetailsError(null);
    setIsDetailsLoading(true);

    try {
      const nextReport = await getAdminReport(item.id);

      if (detailsRequestRef.current !== requestId) return;

      setReport(nextReport);
    } catch (requestError) {
      if (detailsRequestRef.current !== requestId) return;

      setDetailsError(
        getAdminReportErrorMessage(
          requestError,
          isDisputes
            ? "Не удалось загрузить спор."
            : "Не удалось загрузить обращение.",
        ),
      );
    } finally {
      if (detailsRequestRef.current === requestId) {
        setIsDetailsLoading(false);
      }
    }
  };

  const handleDecision = async (decision: ReportDecisionInput) => {
    if (!report || isDeciding) return;

    setIsDeciding(true);

    try {
      if (decision.action === "hide_profile") {
        await updateAdminModeration("profile", report.target_id, {
          visibility: "hidden",
          reason: decision.comment.slice(0, MODERATION_REASON_MAX_LENGTH),
        });
      }

      if (decision.action === "hide_review") {
        await updateAdminModeration("review", report.target_id, {
          visibility: "hidden",
          reason: decision.comment.slice(0, MODERATION_REASON_MAX_LENGTH),
        });
      }

      const updatedReport = await updateAdminReport(report.id, {
        status: "closed",
        decision,
      });

      setReport(updatedReport);
      setReports((current) =>
        current.map((item) =>
          item.id === updatedReport.id
            ? { ...item, status: updatedReport.status }
            : item,
        ),
      );
      setIsDecisionModalOpen(false);
      toast.success("Решение принято");
    } catch (requestError) {
      toast.error(
        getAdminReportErrorMessage(requestError, "Не удалось принять решение"),
      );
    } finally {
      setIsDeciding(false);
    }
  };

  if (selectedId !== null) {
    if (isDetailsLoading) {
      return (
        <DescriptionElem className="admin__state">
          {isDisputes ? "Загрузка спора…" : "Загрузка обращения…"}
        </DescriptionElem>
      );
    }

    if (detailsError || !report) {
      return (
        <div className="admin__state">
          <DescriptionElem>
            {detailsError ??
              (isDisputes ? "Спор не найден." : "Обращение не найдено.")}
          </DescriptionElem>
          <div className="admin__state-actions">
            <button
              type="button"
              className="admin__link-button"
              onClick={() => {
                const item = reports.find((entry) => entry.id === selectedId);

                if (item) void openReport(item);
              }}
            >
              Повторить
            </button>
            <button
              type="button"
              className="admin__link-button"
              onClick={closeDetails}
            >
              {backLabel}
            </button>
          </div>
        </div>
      );
    }

    return (
      <article className="admin-report">
        <div className="admin-report__topbar">
          <button
            type="button"
            className="admin-report__back"
            onClick={closeDetails}
          >
            <RiArrowLeftSLine size={20} aria-hidden="true" />
            {backLabel}
          </button>

          <span
            className={`admin-report__status admin-report__status--${report.status}`}
          >
            {STATUS_LABELS[report.status]}
          </span>
        </div>

        <h2 className="admin-report__number">
          {formatReportNumber(report.id)}
        </h2>

        <dl className="admin-report__facts">
          {report.target_type === "profile" && (
            <div>
              <dt>Объект профиля</dt>
              <dd>
                <Link
                  className="admin-report__link"
                  to={ROUTES.userProfile(report.target_id)}
                >
                  {getTargetLabel(report.target_type, report.target_id)}
                </Link>
              </dd>
            </div>
          )}

          <div>
            <dt>{isDisputes ? "Автор спора" : "Автор обращения"}</dt>
            <dd>ID {report.reporter_id}</dd>
          </div>
          <div>
            <dt>Создано</dt>
            <dd>{formatDateTime(report.created_at)}</dd>
          </div>
        </dl>

        <section className="admin-report__section">
          <h3>Причина</h3>
          <p className="admin-report__text">{report.reason}</p>
        </section>

        {report.consultation && (
          <section className="admin-report__section">
            <h3>Консультация</h3>
            <p className="admin-report__text">{report.consultation.title}</p>
            <p className="admin-report__muted">
              Завершена: {formatDateTime(report.consultation.completed_at)}
            </p>
          </section>
        )}

        {report.target_type === "consultation" && report.status !== "new" && (
          <AdminDisputeChats
            consultationId={report.target_id}
            reportStatus={report.status}
          />
        )}

        {report.target_type === "review" && (
          <AdminReportReview reviewId={report.target_id} />
        )}

        {report.decision && (
          <section className="admin-report__section">
            <h3>Решение</h3>
            <p className="admin-report__decision">
              {getDecisionLabel(report.decision.action, isDisputes)}
            </p>
            <p className="admin-report__text">{report.decision.comment}</p>
            <p className="admin-report__muted">
              Администратор ID {report.decision.admin_id} ·{" "}
              {formatDateTime(report.decision.decided_at)}
            </p>
          </section>
        )}

        {report.status !== "closed" && (
          <div className="admin-report__actions">
            {report.status === "new" ? (
              <button
                type="button"
                className="admin-report__action-button"
                onClick={() => void handleTakeToWork()}
                disabled={isTakingToWork}
              >
                {isTakingToWork ? "Берём в работу..." : "Взять в работу"}
              </button>
            ) : (
              <button
                type="button"
                className="admin-report__action-button"
                onClick={() => setIsDecisionModalOpen(true)}
              >
                Принять решение
              </button>
            )}
          </div>
        )}

        {isDecisionModalOpen && report && (
          <ReportDecisionModal
            targetType={report.target_type}
            isSubmitting={isDeciding}
            onClose={() => {
              if (!isDeciding) setIsDecisionModalOpen(false);
            }}
            onSubmit={handleDecision}
          />
        )}
      </article>
    );
  }

  if (isLoading) {
    return (
      <DescriptionElem className="admin__state">
        {isDisputes ? "Загрузка споров…" : "Загрузка обращений…"}
      </DescriptionElem>
    );
  }

  if (error) {
    return (
      <div className="admin__state">
        <DescriptionElem>{error}</DescriptionElem>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="admin__empty">
        <RiInboxLine size={32} aria-hidden="true" />
        <h2>{isDisputes ? "Споров пока нет" : "Обращений пока нет"}</h2>
        <DescriptionElem>
          {isDisputes
            ? "Новые споры появятся здесь."
            : "Новые обращения пользователей появятся здесь."}
        </DescriptionElem>
      </div>
    );
  }

  return (
    <div className="admin-reports__list">
      {reports.map((item) => (
        <button
          key={item.id}
          type="button"
          className="admin-report-card"
          onClick={() => void openReport(item)}
        >
          <div className="admin-report-card__head">
            <span className="admin-report-card__id">
              {entityLabel} {formatReportNumber(item.id)}
            </span>
            <span
              className={`admin-report-card__status admin-report-card__status--${item.status}`}
            >
              {STATUS_LABELS[item.status]}
            </span>
          </div>

          <p className="admin-report-card__target">
            {getTargetLabel(item.target_type, item.target_id)}
          </p>

          <span className="admin-report-card__date">
            {formatDateTime(item.created_at)}
          </span>
        </button>
      ))}
    </div>
  );
};
