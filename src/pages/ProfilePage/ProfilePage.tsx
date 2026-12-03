import { useEffect, useState } from "react";
import { RiLogoutBoxRLine } from "react-icons/ri";
import { useLocation, useNavigate, useSearchParams } from "react-router";

import { PROFILE_TABS } from "./consts";
import { ProfileAccountTab } from "./ProfileAccountTab";
import { ProfileMentorshipTab } from "./ProfileMentorshipTab";
import { ProfileOverviewTab } from "./ProfileOverviewTab";
import type { ProfileLocationState, ProfileTab } from "./types";
import { useProfileAvatar } from "./useProfileAvatar";
import { getUserProfile, type PublicProfile } from "../../api/profile";
import { SidebarMenu } from "../../components/navigation/SidebarMenu/SidebarMenu";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";
import { SessionsSection } from "../../modules/ProfileSessions";
import { UserRole } from "../../types/user";
import "./ProfilePage.scss";

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isAdmin = user?.role === UserRole.ADMIN;
  const profileTabs = isAdmin
    ? PROFILE_TABS.filter(({ id }) => id !== "mentorship")
    : PROFILE_TABS;
  const requestedTab = searchParams.get("tab");
  const initialTab =
    requestedTab && profileTabs.some(({ id }) => id === requestedTab)
      ? (requestedTab as ProfileTab)
      : (location.state as ProfileLocationState | null)?.profileTab;
  const [activeTab, setActiveTab] = useState<ProfileTab>(() =>
    initialTab && profileTabs.some(({ id }) => id === initialTab)
      ? initialTab
      : "overview",
  );
  const [ownPublicProfile, setOwnPublicProfile] =
    useState<PublicProfile | null>(null);
  const { avatarOverride, fileInputRef, handleFileChange, handleDeleteAvatar } =
    useProfileAvatar();
  const isMentee = user?.role === UserRole.MENTEE;

  useEffect(() => {
    if (!user || user.role !== UserRole.MENTOR || activeTab !== "overview") {
      return;
    }

    let isCancelled = false;

    const loadOwnPublicProfile = async () => {
      try {
        const data = await getUserProfile(user.id);

        if (!isCancelled) {
          setOwnPublicProfile(data);
        }
      } catch {
        // Публичный профиль может быть недоступен; ниже используется fallback из user.
        if (!isCancelled) {
          setOwnPublicProfile(null);
        }
      }
    };

    void loadOwnPublicProfile();

    return () => {
      isCancelled = true;
    };
  }, [user, activeTab]);

  const mentorProfile =
    user?.role === UserRole.MENTOR
      ? (ownPublicProfile?.mentor_profile ?? null)
      : null;

  const publicProfile: PublicProfile = {
    id: user?.id ?? 0,
    name: user?.name ?? "",
    last_name: user?.last_name ?? "",
    contacts:
      ownPublicProfile?.mentor_profile?.contacts ??
      ownPublicProfile?.contacts ??
      null,
    avatar_url: user?.avatar_url ?? ownPublicProfile?.avatar_url ?? null,
    is_online: ownPublicProfile?.is_online,
    last_seen_at: ownPublicProfile?.last_seen_at,
    mentor_profile: mentorProfile,
  };

  const authName = [user?.name, user?.last_name].filter(Boolean).join(" ");
  const publicName = [publicProfile.name, publicProfile.last_name]
    .filter(Boolean)
    .join(" ");
  const displayName = authName || publicName || "Пользователь Skipper";
  const avatarPreview =
    avatarOverride || publicProfile.avatar_url || user?.avatar_url || null;

  const handleTabChange = (tab: ProfileTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // AuthProvider уже очищает пользователя, даже если запрос logout упал
    } finally {
      navigate(ROUTES.home);
    }
  };

  return (
    <div className="profile">
      <div className="container">
        <div className="profile__layout">
          <SidebarMenu
            ariaLabel="Разделы профиля"
            navAriaLabel="Навигация по профилю"
            items={profileTabs}
            activeId={activeTab}
            onSelect={handleTabChange}
            footer={
              <button
                type="button"
                className="sidebar-menu__item sidebar-menu__item--danger"
                onClick={() => void handleLogout()}
              >
                <RiLogoutBoxRLine size={18} aria-hidden="true" />
                <span>Выйти</span>
              </button>
            }
          />

          <div className="profile__main">
            {activeTab === "overview" && (
              <ProfileOverviewTab
                profile={publicProfile}
                reviews={mentorProfile?.reviews ?? []}
                displayName={displayName}
                avatarSrc={avatarPreview}
                onAvatarChange={() => fileInputRef.current?.click()}
                onAvatarDelete={handleDeleteAvatar}
                onBecomeMentor={
                  isMentee
                    ? () => navigate(ROUTES.mentorApplication)
                    : undefined
                }
              />
            )}

            {!isAdmin && activeTab === "mentorship" && <ProfileMentorshipTab />}

            {activeTab === "account" && <ProfileAccountTab />}

            {activeTab === "sessions" && <SessionsSection />}
          </div>
        </div>
      </div>

      <input
        type="file"
        accept="image/jpeg,image/png"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="visually-hidden"
      />
    </div>
  );
};
