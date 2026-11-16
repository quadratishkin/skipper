import { lazy, Suspense, type PropsWithChildren } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Toaster } from "sonner";

import { Footer } from "./components/layout/Footer/Footer";
import { Header } from "./components/layout/Header/Header";
import { ErrorBoundary } from "./components/ui/ErrorBoundary/ErrorBoundary";
import { Loader } from "./components/ui/Loader/Loader";
import { ROUTES, ROUTE_PATTERNS } from "./constants/routes";
import { useAuth } from "./hooks/useAuth";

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
const MentorPage = lazy(() =>
  import("./pages/MentorPage/MentorPage").then((module) => ({
    default: module.MentorPage,
  })),
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage/AuthPage").then((module) => ({
    default: module.AuthPage,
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
const RequestListPage = lazy(() =>
  import("./pages/RequestListPage/RequestListPage").then((module) => ({
    default: module.RequestListPage,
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

export const App = () => {
  const { pathname } = useLocation();
  const showFooter = !pathname.startsWith(ROUTES.messenger);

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
              <Route path={ROUTE_PATTERNS.mentor} element={<MentorPage />} />
              <Route path={ROUTES.auth} element={<AuthPage />} />

              {/* ============ ЗАЯВКИ НА КОНСУЛЬТАЦИЮ (Request) ============ */}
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
              <Route path={ROUTE_PATTERNS.request} element={<RequestPage />} />
              <Route path={ROUTES.requestList} element={<RequestListPage />} />

              {/* ============ МЕНТОР ============ */}
              <Route path={ROUTES.messenger} element={<MessengerPage />} />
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
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {showFooter && <Footer />}
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
};
