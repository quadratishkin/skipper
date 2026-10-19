import { Route, Routes } from "react-router";
import { Toaster } from "sonner";

import { Footer } from "./components/Footer/Footer";
import { Header } from "./components/Header/Header";
import { AuthPage } from "./pages/AuthPage/AuthPage";
import { CatalogPage } from "./pages/CatalogPage/CatalogPage";
import { CreateRequestPage } from "./pages/CreateRequestPage/CreateRequestPage";
import { MainPage } from "./pages/MainPage/MainPage";
import { MentorPage } from "./pages/MentorPage/MentorPage";
import { MessengerPage } from "./pages/MessengerPage/MessengerPage";
import { ProfilePage } from "./pages/ProfilePage/ProfilePage";
import { RequestListPage } from "./pages/RequestListPage/RequestListPage";
import { RequestPage } from "./pages/RequestPage/RequestPage";

export const App = () => {
  return (
    <div className="app">
      <Header />
      <main className="main">
        <Routes>
          {/* ============ ОБЩИЕ ============ */}
          <Route path="/" element={<MainPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/mentors/:mentorId" element={<MentorPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* ============ ЗАЯВКИ НА КОНСУЛЬТАЦИЮ (Request) ============ */}
          <Route path="/requests/new" element={<CreateRequestPage />} />
          <Route
            path="/requests/:requestId/edit"
            element={<CreateRequestPage />}
          />
          <Route path="/requests/:requestId" element={<RequestPage />} />
          <Route path="/request-list" element={<RequestListPage />} />
          {/* <Route path="/requests/my" element={<MyRequestsPage />} /> */}

          {/* ============ ЗАЯВКИ НА МЕНТОРСТВО (MentorApplication) ============ */}
          {/* <Route
            path="/mentor-applications/new"
            element={<CreateMentorApplicationPage />}
          />
          <Route
            path="/mentor-applications/:id/edit"
            element={<CreateMentorApplicationPage />}
          />
          <Route
            path="/mentor-applications/:id"
            element={<MentorApplicationPage />}
          />
          <Route
            path="/mentor-applications/my"
            element={<MyMentorApplicationsPage />}
          /> */}

          {/* ============ АДМИН ============ */}
          {/* <Route
            path="/admin/mentor-applications"
            element={<AdminMentorApplicationsPage />}
          />
          <Route
            path="/admin/mentor-applications/:id"
            element={<AdminMentorApplicationPage />}
          /> */}

          {/* ============ МЕНТОР ============ */}
          {/* <Route path="/mentor/requests" element={<MentorRequestsPage />} /> */}

          {/* ============ ПРОЧЕЕ ============ */}
          <Route path="/messenger" element={<MessengerPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </main>
      <Footer />
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
};
