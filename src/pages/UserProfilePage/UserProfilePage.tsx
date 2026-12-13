import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  getUserProfile,
  getUserProfileErrorMessage,
  type PublicProfile,
} from "../../api/profile";
import { createReport, getCreateReportErrorMessage } from "../../api/reports";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";
import { getMockMentorById, USE_MOCKS } from "../../mocks";
import { getMentorPublicProfile } from "../../mocks/mentorProfile";
import { getMockPublicProfile } from "../../mocks/profile";
import { getMentorReviews } from "../../mocks/reviews";
import { ProfileOverview } from "../../modules/ProfileOverview";
import { ReportModal } from "../../modules/ProfileOverview/components/ReportModal/ReportModal";
import { formatPersonName } from "../../utils/formatters";
import "./UserProfilePage.scss";

export const UserProfilePage = () => {
  const { mentorId, userId } = useParams<{
    mentorId?: string;
    userId?: string;
  }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const profileIdParam = mentorId ?? userId;
  const isOwnProfile = user != null && String(user.id) === profileIdParam;
  const profileId = Number(profileIdParam);
  const isValidProfileId = Number.isInteger(profileId) && profileId > 0;
  const shouldLoadFromApi = !USE_MOCKS && isValidProfileId;
  const [apiProfile, setApiProfile] = useState<PublicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(shouldLoadFromApi);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReporting, setIsReporting] = useState(false);

  const mockMentor =
    USE_MOCKS && mentorId && isValidProfileId
      ? getMockMentorById(mentorId)
      : null;
  const mockUserProfile =
    USE_MOCKS && !mentorId && isValidProfileId
      ? getMockPublicProfile(profileId)
      : null;
  const profile = USE_MOCKS
    ? mockMentor
      ? getMentorPublicProfile(mockMentor)
      : mockUserProfile
    : isValidProfileId
      ? apiProfile
      : null;

  const profileIdForHash = profile?.id;

  useEffect(() => {
    if (!location.hash || profileIdForHash === undefined) return;

    const element = document.getElementById(location.hash.slice(1));

    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [location.hash, profileIdForHash]);

  useEffect(() => {
    if (isOwnProfile || USE_MOCKS) return;

    window.scrollTo({ top: 0 });

    if (!isValidProfileId) return;

    let isCancelled = false;

    const loadProfile = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const data = await getUserProfile(profileId);

        if (!isCancelled) {
          setApiProfile(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(getUserProfileErrorMessage(error));
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [isOwnProfile, isValidProfileId, profileId]);

  if (isOwnProfile) {
    return <Navigate to={ROUTES.profile} replace />;
  }

  if (isValidProfileId && isLoading) {
    return (
      <div className="profile">
        <div className="container">
          <DescriptionElem className="user-profile-page__not-found">
            Загрузка профиля…
          </DescriptionElem>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="profile">
        <div className="container">
          <DescriptionElem className="user-profile-page__not-found">
            {loadError}
          </DescriptionElem>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile">
        <div className="container">
          <DescriptionElem className="user-profile-page__not-found">
            Профиль не найден
          </DescriptionElem>
        </div>
      </div>
    );
  }

  const displayName = formatPersonName(profile.name, profile.last_name);

  const handleReportSubmit = async (reason: string) => {
    if (isReporting) return;

    setIsReporting(true);

    try {
      await createReport({
        target_type: "profile",
        target_id: profile.id,
        reason,
      });
      setIsReportOpen(false);
      toast.success("Жалоба отправлена");
    } catch (error) {
      toast.error(getCreateReportErrorMessage(error));
    } finally {
      setIsReporting(false);
    }
  };

  return (
    <div className="profile profile--public">
      <div className="container">
        <div className="profile__layout profile__layout--public">
          <div className="profile__main">
            <ProfileOverview
              key={profile.id}
              profile={profile}
              reviews={
                USE_MOCKS && mockMentor
                  ? getMentorReviews(mockMentor.id)
                  : (profile.mentor_profile?.reviews ?? [])
              }
              isGuest
              onWriteClick={() => {
                if (profile.mentor_profile?.accepting_new_clients === false) {
                  toast.info(
                    "Ментор не принимает новых работ, поэтому написать ему нельзя.",
                  );
                  return;
                }

                navigate(ROUTES.messenger, {
                  state: {
                    draftMentor: {
                      id: profile.id,
                      name: displayName,
                    },
                  },
                });
              }}
              onReportClick={user ? () => setIsReportOpen(true) : undefined}
            />
          </div>
        </div>
      </div>

      {isReportOpen && (
        <ReportModal
          isSubmitting={isReporting}
          onClose={() => setIsReportOpen(false)}
          onSubmit={(reason) => void handleReportSubmit(reason)}
        />
      )}
    </div>
  );
};
