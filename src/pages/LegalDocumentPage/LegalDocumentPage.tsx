import { RiArrowLeftSLine, RiDownloadLine } from "react-icons/ri";
import { Link } from "react-router";

import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { DOCUMENTS, type DocumentKey } from "../../constants/documents";
import { ROUTES } from "../../constants/routes";
import { LEGAL_DOCUMENTS } from "../../data/legalDocuments";
import "./LegalDocumentPage.scss";

type LegalDocumentPageProps = {
  documentKey: DocumentKey;
};

export const LegalDocumentPage = ({ documentKey }: LegalDocumentPageProps) => {
  const document = LEGAL_DOCUMENTS[documentKey];
  const file = DOCUMENTS[documentKey];

  return (
    <section className="legal-document">
      <div className="container">
        <article className="legal-document__paper">
          <Link to={ROUTES.home} className="legal-document__back">
            <RiArrowLeftSLine size={18} aria-hidden="true" />
            На главную
          </Link>

          <TitleElem level={1} className="legal-document__title">
            {document.title}
          </TitleElem>

          <p className="legal-document__edition">{document.edition}</p>

          <div className="legal-document__content">
            {document.sections.map((section) => (
              <section className="legal-document__section" key={section.title}>
                <TitleElem level={2} className="legal-document__section-title">
                  {section.title}
                </TitleElem>

                {section.paragraphs.map((paragraph) => (
                  <p className="legal-document__paragraph" key={paragraph}>
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="legal-document__actions">
            <a
              href={file.href}
              className="legal-document__download"
              download={file.downloadName}
            >
              <RiDownloadLine size={18} aria-hidden="true" />
              Скачать документ .docx
            </a>
          </div>
        </article>
      </div>
    </section>
  );
};
