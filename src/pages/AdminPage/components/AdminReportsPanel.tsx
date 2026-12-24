import { useRef, useState } from "react";
import { RiArrowLeftSLine, RiInboxLine } from "react-icons/ri";
import { Link } from "react-router";
import { toast } from "sonner";

import { AdminReportReview } from "./AdminReportReview";
import { ReportDecisionModal } from "./ReportDecisionModal";
import {
  getAdminReport,
  getAdminReportErrorMessage,
  getAdminReportsByTargets,
  updateAdminReport,
  type AdminReport,
  type AdminReportListItem,
  type ReportDecisionInput,
  type ReportTargetType,
} from "../../../api/moderation";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import {
  REPORT_DECISION_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
} from "../../../constants/reports";
import { ROUTES } from "../../../constants/routes";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { formatDateTime } from "../../../utils/formatters";
import "./AdminReportsPanel.scss";

const getTargetLabel = (type: ReportTargetType, id: number): string =>
  `${REPORT_TARGET_LABELS[type]} ${id}`;

const formatReportNumber = (id: number): string => String(id).padStart(6, "0");

const sortReports = (items: AdminReportListItem[]): AdminReportListItem[] =>
  [...items].sort((first, second) => {
    const dateDifference =
      new Date(first.created_at).getTime() -
      new Date(second.created_at).getTime();

    return dateDifference !== 0 ? dateDifference : first.id - second.id;
  });

export const AdminReportsPanel = () => {
  const [showClosed, setShowClosed] = useState(false);
  const {
    data: reports = [],
    setData: setReports,
    isLoading,
    error,
  } = useAsyncData(
    async () => {
      const [newReports, reviewReports] = await Promise.all([
        getAdminReportsByTargets(["profile", "review"], "new"),
        getAdminReportsByTargets(["profile", "review"], "in_review"),
      ]);
      const openReports = sortReports([...newReports, ...reviewReports]);

      if (!showClosed) return openReports;

      const closedReports = await getAdminReportsByTargets(
        ["profile", "review"],
        "closed",
      );

      return [...openReports, ...closedReports];
    },
    {
      requestKey: showClosed,
      getErrorMessage: (requestError) =>
        getAdminReportErrorMessage(
          requestError,
          "Не удалось загрузить обращения.",
        ),
    },
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [report, setReport] = useState<AdminReport | null>(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [isTakingToWork, setIsTakingToWork] = useState(false);
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isDeciding, setIsDeciding] = useState(false);
  const detailsRequestRef = useRef(0);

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
      const updatedReport = await updateAdminReport(report.id, {
        status: "in_review",
      });

      setReport(updatedReport);
      setReports((current) =>
        (current ?? []).map((item) =>
          item.id === updatedReport.id
            ? {
                ...item,
                status: updatedReport.status,
                admin_id: updatedReport.admin_id,
              }
            : item,
        ),
      );
      toast.success("Обращение взято в работу");
    } catch (requestError) {
      toast.error(
        getAdminReportErrorMessage(
          requestError,
          "Не удалось взять обращение в работу",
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
          "Не удалось загрузить обращение.",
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
      const updatedReport = await updateAdminReport(report.id, {
        status: "closed",
        decision,
      });

      setReport(updatedReport);
      setReports((current) => {
        const nextReports = (current ?? []).map((item) =>
          item.id === updatedReport.id
            ? {
                ...item,
                status: updatedReport.status,
                admin_id: updatedReport.admin_id,
              }
            : item,
        );

        return showClosed
          ? nextReports
          : nextReports.filter((item) => item.status !== "closed");
      });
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
          Загрузка обращения…
        </DescriptionElem>
      );
    }

    if (detailsError || !report) {
      return (
        <div className="admin__state">
          <DescriptionElem>
            {detailsError ?? "Обращение не найдено."}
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
              К обращениям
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
            <RiArrowLeftSLine size={20} aria-hidden="true" />К обращениям
          </button>

          <span
            className={`admin-report__status admin-report__status--${report.status}`}
          >
            {REPORT_STATUS_LABELS[report.status]}
          </span>
        </div>

        <h2 className="admin-report__number">
          {formatReportNumber(report.id)}
        </h2>

        <dl className="admin-report__facts">
          <div>
            <dt>Объект</dt>
            <dd>
              {report.target_type === "profile" ? (
                <Link
                  className="admin-report__link"
                  to={ROUTES.userProfile(report.target_id)}
                >
                  {getTargetLabel(report.target_type, report.target_id)}
                </Link>
              ) : (
                getTargetLabel(report.target_type, report.target_id)
              )}
            </dd>
          </div>

          <div>
            <dt>Автор обращения</dt>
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

        {report.target_type === "review" && (
          <AdminReportReview reviewId={report.target_id} />
        )}

        {report.decision && (
          <section className="admin-report__section">
            <h3>Решение</h3>
            <p className="admin-report__decision">
              {REPORT_DECISION_LABELS[report.decision.action]}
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

  return (
    <div className="admin-reports">
      <label className="admin-reports__checkbox">
        <input
          type="checkbox"
          checked={showClosed}
          onChange={(event) => setShowClosed(event.target.checked)}
        />
        Показывать закрытые
      </label>

      {isLoading ? (
        <DescriptionElem className="admin__state">
          Загрузка обращений…
        </DescriptionElem>
      ) : error ? (
        <div className="admin__state">
          <DescriptionElem>{error}</DescriptionElem>
        </div>
      ) : reports.length === 0 ? (
        <div className="admin__empty">
          <RiInboxLine size={32} aria-hidden="true" />
          <h2>
            {showClosed ? "Обращений пока нет" : "Открытых обращений пока нет"}
          </h2>
          <DescriptionElem>
            {showClosed
              ? "Обращения пользователей появятся здесь."
              : "Новые обращения пользователей появятся здесь."}
          </DescriptionElem>
        </div>
      ) : (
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
                  Обращение {formatReportNumber(item.id)}
                </span>
                <span
                  className={`admin-report-card__status admin-report-card__status--${item.status}`}
                >
                  {REPORT_STATUS_LABELS[item.status]}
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
      )}
    </div>
  );
};
