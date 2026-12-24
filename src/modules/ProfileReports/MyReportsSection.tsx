import { Link } from "react-router";

import { getMyReports } from "../../api/moderation";
import { MainActiveButton } from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import {
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
} from "../../constants/reports";
import { ROUTES } from "../../constants/routes";
import { useAsyncData } from "../../hooks/useAsyncData";
import { formatDate } from "../../utils/formatters";
import "./MyReportsSection.scss";

export const MyReportsSection = () => {
  const {
    data: reports = [],
    isLoading,
    error,
    reload,
  } = useAsyncData(getMyReports, {
    errorMessage: "Не удалось загрузить обращения",
  });

  return (
    <div className="profile-tab-content">
      <div className="profile-page-head">
        <TitleElem level={1} className="profile-page-head__title">
          Мои обращения
        </TitleElem>
      </div>

      <section className="profile-section" aria-label="Мои обращения">
        {isLoading ? (
          <DescriptionElem className="my-reports__state">
            Загрузка обращений…
          </DescriptionElem>
        ) : error ? (
          <div className="my-reports__state">
            <DescriptionElem>{error}</DescriptionElem>
            <MainActiveButton onClick={() => void reload()}>
              Повторить
            </MainActiveButton>
          </div>
        ) : reports.length === 0 ? (
          <DescriptionElem className="my-reports__state">
            Вы пока не отправляли обращения.
          </DescriptionElem>
        ) : (
          <div className="my-reports">
            {reports.map((report) => (
              <Link
                className="my-reports__item"
                key={report.id}
                to={ROUTES.myReport(report.id)}
              >
                <span className="my-reports__title">
                  {REPORT_TARGET_LABELS[report.target_type]} №{report.target_id}
                </span>
                <span
                  className={`my-reports__status my-reports__status--${report.status}`}
                >
                  {REPORT_STATUS_LABELS[report.status]}
                </span>
                <span className="my-reports__date">
                  {formatDate(report.created_at)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
