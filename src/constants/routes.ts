export const ROUTES = {
  home: "/",
  catalog: "/catalog",
  auth: "/auth",
  createRequest: "/requests/new",
  requestList: "/request-list",
  messenger: "/messenger",
  profile: "/profile",
  mentorApplication: "/mentor-applications/new",
  mentor: (mentorId: string) => `/mentors/${mentorId}`,
  request: (requestId: string) => `/requests/${requestId}`,
  editRequest: (requestId: string) => `/requests/${requestId}/edit`,
} as const;

export const ROUTE_PATTERNS = {
  mentor: "/mentors/:mentorId",
  request: "/requests/:requestId",
  editRequest: "/requests/:requestId/edit",
} as const;
