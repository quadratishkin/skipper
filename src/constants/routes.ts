export const ROUTES = {
  home: "/",
  catalog: "/catalog",
  auth: "/auth",
  createRequest: "/requests/new",
  requests: "/requests",
  privacyPolicy: "/privacy",
  userAgreement: "/terms",
  dataDistributionConsent: "/distribution-consent",
  messenger: "/messenger",
  consultationOffers: "/consultation-offers",
  profile: "/profile",
  admin: "/admin",
  adminApplications: "/admin/applications",
  adminReports: "/admin/reports",
  adminDisputes: "/admin/disputes",
  myReports: "/reports",
  myReport: (reportId: number | string) => `/reports/${reportId}`,
  mentorApplication: "/mentor-applications/new",
  mentorApplicationDetails: (applicationId: number | string) =>
    `/mentor-applications/${applicationId}`,
  editMentorApplication: (applicationId: number | string) =>
    `/mentor-applications/${applicationId}/edit`,
  mentor: (mentorId: string) => `/mentors/${mentorId}`,
  userProfile: (userId: number | string) => `/users/${userId}`,
  request: (requestId: string) => `/requests/${requestId}`,
  editRequest: (requestId: string) => `/requests/${requestId}/edit`,
} as const;

export const ROUTE_PATTERNS = {
  adminSection: "/admin/:section",
  editMentorApplication: "/mentor-applications/:applicationId/edit",
  mentorApplicationDetails: "/mentor-applications/:applicationId",
  mentor: "/mentors/:mentorId",
  userProfile: "/users/:userId",
  myReport: "/reports/:reportId",
  request: "/requests/:requestId",
  editRequest: "/requests/:requestId/edit",
} as const;
