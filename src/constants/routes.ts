export const ROUTES = {
  home: "/",
  catalog: "/catalog",
  auth: "/auth",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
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
  adminDisputes: "/admin/disputes",
  adminReports: "/admin/reports",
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
  request: "/requests/:requestId",
  editRequest: "/requests/:requestId/edit",
} as const;
