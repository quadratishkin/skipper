import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { PROFILE_TABS } from "./consts";
import { ProfileAccountTab } from "./ProfileAccountTab";
import { ProfileMentorshipTab } from "./ProfileMentorshipTab";
import { ProfileOverviewTab } from "./ProfileOverviewTab";
import { ProfileRequestsTab } from "./ProfileRequestsTab";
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
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialTab = (location.state as ProfileLocationState | null)
    ?.profileTab;
  const [activeTab, setActiveTab] = useState<ProfileTab>(() =>
    initialTab && PROFILE_TABS.some(({ id }) => id === initialTab)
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

  return (
    <div className="profile">
      <div className="container">
        <div className="profile__layout">
          <SidebarMenu
            ariaLabel="Разделы профиля"
            navAriaLabel="Навигация по профилю"
            items={PROFILE_TABS}
            activeId={activeTab}
            onSelect={handleTabChange}
          />

          <div className="profile__main">
            {activeTab === "overview" && (
              <ProfileOverviewTab
                profile={publicProfile}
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

            {activeTab === "mentorship" && <ProfileMentorshipTab />}

            {activeTab === "requests" && <ProfileRequestsTab />}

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
