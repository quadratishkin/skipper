import { lazy, Suspense, type PropsWithChildren } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router";
import { Toaster } from "sonner";

import { DisputeChatWidget } from "./components/disputes/DisputeChatWidget/DisputeChatWidget";
import { Footer } from "./components/layout/Footer/Footer";
import { Header } from "./components/layout/Header/Header";
import { CookieConsent } from "./components/ui/CookieConsent/CookieConsent";
import { ErrorBoundary } from "./components/ui/ErrorBoundary/ErrorBoundary";
import { Loader } from "./components/ui/Loader/Loader";
import { ROUTES, ROUTE_PATTERNS } from "./constants/routes";
import { useAuth } from "./hooks/useAuth";
import { useYandexMetrika } from "./hooks/useYandexMetrika";
import { UserRole } from "./types/user";

const MainPage = lazy(() =>
  import("./pages/MainPage/MainPage").then((module) => ({
    default: module.MainPage,
  })),
);
const CatalogPage = lazy(() =>
  import("./pages/CatalogPage/CatalogPage").then((module) => ({
    default: module.CatalogPage,
  })),
);
const UserProfilePage = lazy(() =>
  import("./pages/UserProfilePage/UserProfilePage").then((module) => ({
    default: module.UserProfilePage,
  })),
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage/AuthPage").then((module) => ({
    default: module.AuthPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import("./pages/ForgotPasswordPage/ForgotPasswordPage").then((module) => ({
    default: module.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("./pages/ResetPasswordPage/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage,
  })),
);
const CreateRequestPage = lazy(() =>
  import("./pages/CreateRequestPage/CreateRequestPage").then((module) => ({
    default: module.CreateRequestPage,
  })),
);
const RequestPage = lazy(() =>
  import("./pages/RequestPage/RequestPage").then((module) => ({
    default: module.RequestPage,
  })),
);
const RequestsPage = lazy(() =>
  import("./pages/RequestsPage/RequestsPage").then((module) => ({
    default: module.RequestsPage,
  })),
);
const LegalDocumentPage = lazy(() =>
  import("./pages/LegalDocumentPage/LegalDocumentPage").then((module) => ({
    default: module.LegalDocumentPage,
  })),
);
const MessengerPage = lazy(() =>
  import("./pages/MessengerPage/MessengerPage").then((module) => ({
    default: module.MessengerPage,
  })),
);
const ConsultationOffersPage = lazy(() =>
  import("./pages/ConsultationOffersPage/ConsultationOffersPage").then(
    (module) => ({
      default: module.ConsultationOffersPage,
    }),
  ),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage/ProfilePage").then((module) => ({
    default: module.ProfilePage,
  })),
);
const MentorApplicationPage = lazy(() =>
  import("./pages/MentorApplicationPage/MentorApplicationPage").then(
    (module) => ({
      default: module.MentorApplicationPage,
    }),
  ),
);
const MentorApplicationDetailsPage = lazy(() =>
  import("./pages/MentorApplicationDetailsPage/MentorApplicationDetailsPage").then(
    (module) => ({
      default: module.MentorApplicationDetailsPage,
    }),
  ),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage/AdminPage").then((module) => ({
    default: module.AdminPage,
  })),
);
const MyReportPage = lazy(() =>
  import("./pages/MyReportPage/MyReportPage").then((module) => ({
    default: module.MyReportPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  })),
);

const ProtectedRoute = ({ children }: PropsWithChildren) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.auth} replace />;
  }

  return <>{children}</>;
};

const AdminRoute = ({ children }: PropsWithChildren) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (user?.role !== UserRole.ADMIN) {
    return <Navigate to={ROUTES.profile} replace />;
  }

  return <>{children}</>;
};

const AdminSectionPage = () => {
  const { section } = useParams<{ section: string }>();

  if (
    section !== "applications" &&
    section !== "reports" &&
    section !== "disputes"
  ) {
    return <Navigate to={ROUTES.adminApplications} replace />;
  }

  return <AdminPage key={section} section={section} />;
};

const RequestPagesRoute = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (user?.role === UserRole.ADMIN) {
    return <NotFoundPage />;
  }

  return <Outlet />;
};

export const App = () => {
  const { pathname } = useLocation();
  const showFooter = !pathname.startsWith(ROUTES.messenger);
  const { accept, decline, shouldShowCookieConsent } = useYandexMetrika();

  return (
    <div className="app">
      <Header />
      <main className="main">
        <ErrorBoundary>
          <Suspense fallback={<Loader />}>
            <Routes>
              {/* ============ ОБЩИЕ ============ */}
              <Route path={ROUTES.home} element={<MainPage />} />
              <Route path={ROUTES.catalog} element={<CatalogPage />} />
              <Route
                path={ROUTE_PATTERNS.mentor}
                element={<UserProfilePage />}
              />
              <Route
                path={ROUTE_PATTERNS.userProfile}
                element={<UserProfilePage />}
              />
              <Route path={ROUTES.auth} element={<AuthPage />} />
              <Route
                path={ROUTES.forgotPassword}
                element={<ForgotPasswordPage />}
              />
              <Route
                path={ROUTES.resetPassword}
                element={<ResetPasswordPage />}
              />
              <Route
                path={ROUTES.privacyPolicy}
                element={<LegalDocumentPage documentKey="privacy" />}
              />
              <Route
                path={ROUTES.userAgreement}
                element={<LegalDocumentPage documentKey="terms" />}
              />
              <Route
                path={ROUTES.dataDistributionConsent}
                element={<LegalDocumentPage documentKey="distribution" />}
              />

              {/* ============ ЗАЯВКИ НА КОНСУЛЬТАЦИЮ (Request) ============ */}
              <Route element={<RequestPagesRoute />}>
                <Route
                  path={ROUTES.createRequest}
                  element={
                    <ProtectedRoute>
                      <CreateRequestPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTE_PATTERNS.editRequest}
                  element={
                    <ProtectedRoute>
                      <CreateRequestPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTE_PATTERNS.request}
                  element={<RequestPage />}
                />
                <Route
                  path={ROUTES.requests}
                  element={
                    <ProtectedRoute>
                      <RequestsPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* ============ МЕНТОР ============ */}
              <Route
                path={ROUTES.messenger}
                element={
                  <ProtectedRoute>
                    <MessengerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path={ROUTES.consultationOffers}
                element={
                  <ProtectedRoute>
                    <ConsultationOffersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path={ROUTES.profile}
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path={ROUTE_PATTERNS.myReport}
                element={
                  <ProtectedRoute>
                    <MyReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path={ROUTES.admin}
                element={<Navigate to={ROUTES.adminApplications} replace />}
              />
              <Route
                path={ROUTE_PATTERNS.adminSection}
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <AdminSectionPage />
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path={ROUTES.mentorApplication}
                element={<MentorApplicationPage />}
              />
              <Route
                path={ROUTE_PATTERNS.editMentorApplication}
                element={<MentorApplicationPage />}
              />
              <Route
                path={ROUTE_PATTERNS.mentorApplicationDetails}
                element={
                  <ProtectedRoute>
                    <MentorApplicationDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {showFooter && <Footer />}
      <Toaster position="top-right" richColors closeButton />
      <DisputeChatWidget />
      {shouldShowCookieConsent && (
        <CookieConsent onAccept={accept} onDecline={decline} />
      )}
    </div>
  );
};
