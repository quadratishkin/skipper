import { Link, useParams } from "react-router";

import { getMyReport } from "../../api/moderation";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import {
  REPORT_DECISION_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
} from "../../constants/reports";
import { ROUTES } from "../../constants/routes";
import { useAsyncData } from "../../hooks/useAsyncData";
import { formatDate, formatDateTime } from "../../utils/formatters";
import "./MyReportPage.scss";

export const MyReportPage = () => {
  const { reportId } = useParams<{ reportId: string }>();
  const numericId = Number(reportId);
  const isValidId = Number.isInteger(numericId) && numericId > 0;
  const {
    data: report,
    isLoading,
    error,
  } = useAsyncData(() => getMyReport(numericId), {
    enabled: isValidId,
    requestKey: numericId,
    errorMessage: "Не удалось загрузить обращение",
  });
  const pageError = isValidId ? error : "Некорректный ID обращения";

  return (
    <div className="my-report-page">
      <div className="container">
        <div className="my-report-page__wrapper">
          <Link
            className="my-report-page__back"
            to={`${ROUTES.profile}?tab=reports`}
          >
            ← К моим обращениям
          </Link>

          {isLoading ? (
            <DescriptionElem>Загрузка обращения…</DescriptionElem>
          ) : pageError || !report ? (
            <DescriptionElem>
              {pageError ?? "Обращение не найдено"}
            </DescriptionElem>
          ) : (
            <>
              <header className="my-report-page__head">
                <div>
                  <p className="my-report-page__eyebrow">Обращение</p>
                  <TitleElem level={1} className="my-report-page__title">
                    №{report.id}
                  </TitleElem>
                </div>

                <span
                  className={`my-report-page__status my-report-page__status--${report.status}`}
                >
                  {REPORT_STATUS_LABELS[report.status]}
                </span>
              </header>

              <dl className="my-report-page__facts">
                <div>
                  <dt>Объект</dt>
                  <dd>
                    {report.target_type === "profile" ? (
                      <Link
                        className="my-report-page__link"
                        to={ROUTES.userProfile(report.target_id)}
                      >
                        {REPORT_TARGET_LABELS[report.target_type]} №
                        {report.target_id}
                      </Link>
                    ) : (
                      `${REPORT_TARGET_LABELS[report.target_type]} №${report.target_id}`
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Создано</dt>
                  <dd>{formatDate(report.created_at)}</dd>
                </div>
              </dl>

              <section className="my-report-page__section">
                <h2>Причина</h2>
                <p>{report.reason}</p>
              </section>

              <section className="my-report-page__section">
                <h2>Решение</h2>

                {report.decision ? (
                  <>
                    <p className="my-report-page__decision">
                      {REPORT_DECISION_LABELS[report.decision.action]}
                    </p>
                    <p>{report.decision.comment}</p>
                    <p className="my-report-page__muted">
                      {formatDateTime(report.decision.decided_at)}
                    </p>
                  </>
                ) : (
                  <p className="my-report-page__muted">
                    Решение пока не принято.
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
