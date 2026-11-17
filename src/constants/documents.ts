import { ROUTES } from "./routes";

export const DOCUMENTS = {
  privacy: {
    route: ROUTES.privacyPolicy,
    title: "Политика обработки персональных данных",
    href: "/documents/privacy-policy.docx",
    downloadName: "Политика_персональных_данных.docx",
  },
  terms: {
    route: ROUTES.userAgreement,
    title: "Пользовательское соглашение",
    href: "/documents/user-agreement.docx",
    downloadName: "Пользовательское_соглашение.docx",
  },
  distribution: {
    route: ROUTES.dataDistributionConsent,
    title: "Согласие на распространение данных",
    href: "/documents/data-distribution-consent.docx",
    downloadName: "Согласие_на_распространение_персональных_данных.docx",
  },
} as const;

export type DocumentKey = keyof typeof DOCUMENTS;
