import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  RiCheckLine,
  RiCloseLine,
  RiFileAddLine,
  RiPencilLine,
  RiSubtractLine,
  RiTimeLine,
} from "react-icons/ri";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

import {
  ACCOUNT_TABS,
  MENTOR_REQUEST_STATUS_LABELS,
  PROFILE_FIELDS,
  PROFILE_TABS,
} from "./consts";
import { profileSchema, type ProfileForm } from "./profileSchema";
import type { AccountTab, ProfileLocationState, ProfileTab } from "./types";
import { ApiError } from "../../api/ApiError";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  deleteAvatar,
  getAvatarErrorMessage,
  updateMe,
  uploadAvatar,
  type UpdateUserPayload,
  type User,
} from "../../api/auth";
import {
  deleteMentorApplication,
  getMentorApplications,
  type MentorApplication,
  type MentorApplicationStatus,
} from "../../api/mentorApplications";
import { getUserProfile, type PublicProfile } from "../../api/profile";
import { ExtraButton, MainActiveButton } from "../../components/FormButtons";
import { FormField } from "../../components/FormField/FormField";
import { SidebarMenu } from "../../components/SidebarMenu/SidebarMenu";
import { StepItem } from "../../components/StepItem/StepItem";
import { DescriptionElem } from "../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { BECOME_EXPERT_STEPS } from "../../data/BecomeExpertData";
import {
  deleteMenteeRequest,
  getMenteeRequests,
  type MenteeRequest,
} from "../../data/MenteeRequestsData";
import { PROFILE_MENTOR_REQUESTS } from "../../data/ProfileData";
import { useAuth } from "../../hooks/useAuth";
import { USE_MOCKS } from "../../mocks";
import { MenteeRequestsTab } from "../../modules/MenteeRequests";
import {
  AboutEditor,
  DeleteAccountSection,
  ServicesTab,
} from "../../modules/ProfileAccount";
import { ProfileOverview } from "../../modules/ProfileOverview";
import { SessionsSection } from "../../modules/ProfileSessions";
import { UserRole } from "../../types/user";
import { formatDate } from "../../utils/formatters";
import { toMentorApplicationFormState } from "../../utils/mentorApplication";
import "./ProfilePage.scss";

type MentorRequestRow = {
  id: number;
  industry: string;
  status: MentorApplicationStatus;
  application?: MentorApplication;
};

const canEditMentorRequest = (status: MentorApplicationStatus): boolean =>
  status === "new" || status === "rejected";

// Email и дата рождения пока доступны только для чтения.
const getProfileValues = (user: User | null): ProfileForm => ({
  name: user?.name ?? "",
  surname: user?.last_name ?? "",
  date: user?.date_of_birth ?? "",
  email: user?.email ?? "",
  phone: user?.phone_number ?? "",
});

const hasProfileFieldValue = (
  user: User | null,
  field: keyof ProfileForm,
): boolean => {
  switch (field) {
    case "name":
      return Boolean(user?.name.trim());
    case "surname":
      return Boolean(user?.last_name.trim());
    case "date":
      return Boolean(user?.date_of_birth);
    case "email":
      return Boolean(user?.email.trim());
    case "phone":
      return true;
    default:
      return true;
  }
};

const getProfilePatch = (
  user: User | null,
  values: ProfileForm,
): UpdateUserPayload => {
  const patch: UpdateUserPayload = {};
  const name = values.name.trim();
  const lastName = values.surname.trim();
  const phoneNumber = values.phone.trim();

  if (name !== (user?.name?.trim() ?? "")) {
    patch.name = name;
  }

  if (lastName !== (user?.last_name?.trim() ?? "")) {
    patch.last_name = lastName;
  }

  if (phoneNumber !== (user?.phone_number?.trim() ?? "")) {
    patch.phone_number = phoneNumber;
  }

  return patch;
};

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png"];
const AVATAR_MAX_DIMENSION = 4096;
const AVATAR_MAX_PIXELS = 4_000_000;

const getImageDimensions = (
  file: File,
): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image decode failed"));
    };

    image.src = url;
  });

export const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialTab = (location.state as ProfileLocationState | null)
    ?.profileTab;
  const [activeTab, setActiveTab] = useState<ProfileTab>(() => {
    if (initialTab && PROFILE_TABS.some(({ id }) => id === initialTab)) {
      return initialTab;
    }

    return "overview";
  });
  const [activeAccountTab, setActiveAccountTab] =
    useState<AccountTab>("personal");
  const isMentee = user?.role === UserRole.MENTEE;
  const visibleAccountTabs = isMentee
    ? ACCOUNT_TABS.filter(({ id }) => id === "personal")
    : ACCOUNT_TABS;
  const displayedAccountTab = isMentee ? "personal" : activeAccountTab;
  const [ownPublicProfile, setOwnPublicProfile] =
    useState<PublicProfile | null>(null);
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const [mentorRequests, setMentorRequests] = useState<MentorRequestRow[]>(
    () => (USE_MOCKS ? PROFILE_MENTOR_REQUESTS : []),
  );
  const [isMentorRequestsLoading, setIsMentorRequestsLoading] =
    useState(!USE_MOCKS);
  const [mentorRequestsError, setMentorRequestsError] = useState<string | null>(
    null,
  );
  const [menteeRequests, setMenteeRequests] = useState<MenteeRequest[]>(() =>
    user ? getMenteeRequests(user.id) : [],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: getProfileValues(user),
  });

  const phoneValue = useWatch({ control, name: "phone" });
  const visibleProfileFields = PROFILE_FIELDS.filter(({ name }) =>
    hasProfileFieldValue(user, name),
  );

  useEffect(() => {
    reset(getProfileValues(user));
  }, [user, reset]);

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

  // Освобождаем blob-URL превью при замене или размонтировании
  useEffect(() => {
    if (!avatarOverride?.startsWith("blob:")) return;

    return () => URL.revokeObjectURL(avatarOverride);
  }, [avatarOverride]);

  useEffect(() => {
    if (USE_MOCKS) return;

    let isCancelled = false;

    const loadMentorRequests = async () => {
      setIsMentorRequestsLoading(true);
      setMentorRequestsError(null);

      try {
        const items = await getMentorApplications();

        if (!isCancelled) {
          setMentorRequests(
            items.map((application) => ({
              id: application.id,
              industry: application.industry.name,
              status: application.status,
              application,
            })),
          );
        }
      } catch (error) {
        if (!isCancelled) {
          setMentorRequestsError(
            getApiErrorMessage(error, "Не удалось загрузить заявки"),
          );
        }
      } finally {
        if (!isCancelled) setIsMentorRequestsLoading(false);
      }
    };

    void loadMentorRequests();

    return () => {
      isCancelled = true;
    };
  }, []);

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

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
      toast.error("Поддерживаются только изображения JPEG или PNG");
      input.value = "";
      return;
    }

    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("Файл больше 5 МБ. Выберите изображение меньше.");
      input.value = "";
      return;
    }

    let dimensions: { width: number; height: number };

    try {
      dimensions = await getImageDimensions(file);
    } catch {
      toast.error("Не удалось прочитать изображение. Выберите JPEG или PNG.");
      input.value = "";
      return;
    }

    if (
      dimensions.width > AVATAR_MAX_DIMENSION ||
      dimensions.height > AVATAR_MAX_DIMENSION ||
      dimensions.width * dimensions.height > AVATAR_MAX_PIXELS
    ) {
      toast.error(
        "Изображение слишком большое. Максимум 4096×4096 и 4 млн пикселей.",
      );
      input.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarOverride(previewUrl);

    const toastId = toast.loading("Загружаем фото…");

    try {
      const avatarUrl = await uploadAvatar(file);

      setAvatarOverride(avatarUrl);
      if (user) {
        setUser({ ...user, avatar_url: avatarUrl });
      }
      toast.success("Фото обновлено", { id: toastId });
    } catch (error) {
      setAvatarOverride(null);
      toast.error(getAvatarErrorMessage(error), { id: toastId });
    } finally {
      input.value = "";
    }
  };

  const handleDeleteAvatar = async () => {
    const toastId = toast.loading("Удаляем фото…");

    try {
      await deleteAvatar();
      setAvatarOverride(null);

      if (user) {
        setUser({ ...user, avatar_url: undefined });
      }

      toast.success("Фото удалено", { id: toastId });
    } catch (error) {
      toast.error(getAvatarErrorMessage(error), { id: toastId });
    }
  };

  const handleTabChange = (tab: ProfileTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    reset(getProfileValues(user));
  };

  const onSubmit = async (values: ProfileForm) => {
    const patch = getProfilePatch(user, values);
    const hasProfileChanges = Object.keys(patch).length > 0;

    if (!hasProfileChanges) {
      toast.info("Изменений нет");
      return;
    }

    try {
      const updatedUser = await updateMe(patch);

      if (user) {
        setUser({ ...user, ...patch, ...(updatedUser ?? {}) });
      } else if (updatedUser) {
        setUser(updatedUser);
      }

      toast.success("Изменения сохранены");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Не удалось сохранить изменения",
      );
    }
  };

  const handleEditRequest = (request: MentorRequestRow) => {
    if (!canEditMentorRequest(request.status)) return;

    if (!USE_MOCKS && !request.application) {
      toast.error("Не удалось загрузить заявку для редактирования");
      return;
    }

    navigate(ROUTES.editMentorApplication(request.id), {
      state: request.application
        ? toMentorApplicationFormState(request.application)
        : undefined,
    });
  };

  const handleOpenRequest = (request: MentorRequestRow) => {
    navigate(ROUTES.mentorApplicationDetails(request.id));
  };

  const handleDeleteRequest = async (request: MentorRequestRow) => {
    if (
      request.status === "approved" &&
      !window.confirm("Удалить принятую заявку? Это действие нельзя отменить.")
    ) {
      return;
    }

    if (!USE_MOCKS) {
      try {
        await deleteMentorApplication(request.id);
        setMentorRequests((prev) =>
          prev.filter((item) => item.id !== request.id),
        );
        toast.success("Заявка удалена");
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Не удалось удалить заявку"));
      }

      return;
    }

    setMentorRequests((prev) => prev.filter((item) => item.id !== request.id));
    toast.success("Заявка удалена (демо-режим)");
  };

  const handleEditMenteeRequest = (requestId: string) => {
    navigate(ROUTES.editRequest(requestId));
  };

  const handleDeleteMenteeRequest = (requestId: string) => {
    if (!user) return;

    if (!window.confirm("Удалить заявку?")) return;

    deleteMenteeRequest(user.id, requestId);
    setMenteeRequests((prev) =>
      prev.filter((request) => request.id !== requestId),
    );
    toast.success("Заявка удалена");
  };

  const handleBecomeMentor = () => {
    navigate(ROUTES.mentorApplication);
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
              <ProfileOverview
                profile={publicProfile}
                displayName={displayName}
                avatarSrc={avatarPreview}
                onAvatarChange={() => fileInputRef.current?.click()}
                onAvatarDelete={handleDeleteAvatar}
                onBecomeMentor={isMentee ? handleBecomeMentor : undefined}
              />
            )}

            {activeTab === "mentorship" && (
              <div className="profile-tab-content">
                <div className="profile-page-head">
                  <TitleElem level={1} className="profile-page-head__title">
                    Менторство
                  </TitleElem>
                </div>

                <section
                  className="profile-section"
                  aria-label="Мои заявки на ментора"
                >
                  <div className="profile-requests">
                    <div className="profile-requests__head" aria-hidden="true">
                      <span>Отрасль</span>
                      <span>Статус</span>
                      <span>Действия</span>
                    </div>

                    {isMentorRequestsLoading ? (
                      <DescriptionElem className="profile-requests__empty">
                        Загрузка заявок…
                      </DescriptionElem>
                    ) : mentorRequestsError ? (
                      <DescriptionElem className="profile-requests__empty">
                        {mentorRequestsError}
                      </DescriptionElem>
                    ) : mentorRequests.length > 0 ? (
                      mentorRequests.map((request) => {
                        const applicantComment =
                          request.application?.applicant_comment?.trim();
                        const adminComment =
                          request.application?.comment?.trim();

                        return (
                          <div
                            className="profile-requests__row profile-requests__row--clickable"
                            key={request.id}
                            role="link"
                            tabIndex={0}
                            title="Открыть заявку"
                            onClick={() => handleOpenRequest(request)}
                            onKeyDown={(event) => {
                              if (event.target !== event.currentTarget) return;

                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                handleOpenRequest(request);
                              }
                            }}
                          >
                            <span className="profile-requests__industry">
                              {request.industry}
                            </span>

                            <span
                              className={`profile-requests__status profile-requests__status--${request.status}`}
                              title={
                                MENTOR_REQUEST_STATUS_LABELS[request.status]
                              }
                              aria-label={
                                MENTOR_REQUEST_STATUS_LABELS[request.status]
                              }
                            >
                              <span
                                className="profile-requests__status-icon"
                                aria-hidden="true"
                              >
                                {request.status === "approved" ? (
                                  <RiCheckLine size={14} />
                                ) : request.status === "rejected" ? (
                                  <RiSubtractLine size={14} />
                                ) : request.status === "new" ? (
                                  <RiFileAddLine size={14} />
                                ) : (
                                  <RiTimeLine size={14} />
                                )}
                              </span>
                              <span className="profile-requests__status-label">
                                {MENTOR_REQUEST_STATUS_LABELS[request.status]}
                              </span>
                            </span>

                            <div className="profile-requests__actions">
                              {canEditMentorRequest(request.status) && (
                                <button
                                  type="button"
                                  className="profile-requests__action profile-requests__action--edit"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    void handleEditRequest(request);
                                  }}
                                  title="Редактировать заявку"
                                  aria-label="Редактировать заявку"
                                >
                                  <RiPencilLine size={16} aria-hidden="true" />
                                  <span className="profile-requests__action-label">
                                    Редактировать
                                  </span>
                                </button>
                              )}
                              <button
                                type="button"
                                className="profile-requests__action profile-requests__action--delete"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  void handleDeleteRequest(request);
                                }}
                                title="Удалить заявку"
                                aria-label="Удалить заявку"
                              >
                                <RiCloseLine size={16} aria-hidden="true" />
                                <span className="profile-requests__action-label">
                                  Удалить
                                </span>
                              </button>
                            </div>

                            {(applicantComment || adminComment) && (
                              <div className="profile-requests__details">
                                {applicantComment && (
                                  <p className="profile-requests__detail">
                                    <span className="profile-requests__detail-label">
                                      Опыт:
                                    </span>{" "}
                                    {applicantComment}
                                  </p>
                                )}

                                {adminComment && (
                                  <p className="profile-requests__detail profile-requests__detail--admin">
                                    <span className="profile-requests__detail-label">
                                      {request.status === "rejected"
                                        ? "Причина отказа:"
                                        : "Комментарий администратора:"}
                                    </span>{" "}
                                    {adminComment}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <DescriptionElem className="profile-requests__empty">
                        Заявок на ментора пока нет.
                      </DescriptionElem>
                    )}
                  </div>
                </section>

                <section className="profile-section profile-expert">
                  <div className="profile-expert__panel">
                    <TitleElem level={2} className="profile-expert__title">
                      Как стать экспертом
                    </TitleElem>

                    <ol className="profile-expert__list">
                      {BECOME_EXPERT_STEPS.map((step) => (
                        <StepItem
                          key={step.number}
                          variant="become-expert"
                          {...step}
                        />
                      ))}
                    </ol>

                    <DescriptionElem className="profile-expert__note">
                      Работаете в нескольких сферах? Для каждой можно подать
                      отдельную заявку.
                    </DescriptionElem>
                  </div>

                  <button
                    type="button"
                    className="profile-expert__btn"
                    onClick={() => navigate(ROUTES.mentorApplication)}
                  >
                    Стать специалистом
                  </button>
                </section>
              </div>
            )}

            {activeTab === "requests" && (
              <MenteeRequestsTab
                requests={menteeRequests}
                onCreate={() => navigate(ROUTES.createRequest)}
                onEdit={handleEditMenteeRequest}
                onDelete={handleDeleteMenteeRequest}
              />
            )}

            {activeTab === "account" && (
              <div className="profile-tab-content">
                <div className="profile-page-head">
                  <TitleElem level={1} className="profile-page-head__title">
                    Аккаунт
                  </TitleElem>
                </div>

                <nav
                  className="profile-account__nav"
                  aria-label="Разделы аккаунта"
                >
                  {visibleAccountTabs.map(({ id, label, icon: Icon }) => {
                    const isActive = displayedAccountTab === id;

                    return (
                      <button
                        key={id}
                        type="button"
                        className={`profile-account__tab${
                          isActive ? " profile-account__tab--active" : ""
                        }`}
                        onClick={() => setActiveAccountTab(id)}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <Icon size={18} aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </nav>

                <div className="profile-account__content">
                  {displayedAccountTab === "personal" && (
                    <>
                      <section
                        className="profile-settings"
                        aria-label="Личные данные"
                      >
                        <form
                          className="profile-form"
                          onSubmit={handleSubmit(onSubmit)}
                          noValidate
                        >
                          <div className="profile-form__fields">
                            {visibleProfileFields.map(
                              ({
                                name,
                                label,
                                type,
                                placeholder,
                                autoComplete,
                                wide,
                                readOnly,
                              }) => {
                                const error = errors[name];

                                return (
                                  <FormField
                                    key={name}
                                    label={label}
                                    htmlFor={`profile-${name}`}
                                    className={`profile-form__input${
                                      wide ? " profile-form__input--wide" : ""
                                    }`}
                                    labelClassName="profile-form__label"
                                    labelRowClassName="profile-form__label-row"
                                    error={error?.message}
                                    errorClassName="profile-form__error"
                                    errorId={`profile-${name}-error`}
                                    labelAction={
                                      name === "phone" ? (
                                        <button
                                          type="button"
                                          className="profile-form__clear"
                                          onClick={() =>
                                            setValue("phone", "", {
                                              shouldDirty: true,
                                              shouldValidate: true,
                                            })
                                          }
                                          disabled={!phoneValue}
                                          title="Очистить телефон"
                                          aria-label="Очистить телефон"
                                        >
                                          Очистить
                                        </button>
                                      ) : undefined
                                    }
                                  >
                                    {type === "date" ? (
                                      <input
                                        id={`profile-${name}`}
                                        type="text"
                                        className="profile-form__field"
                                        value={
                                          user?.date_of_birth
                                            ? formatDate(user.date_of_birth)
                                            : ""
                                        }
                                        readOnly
                                        title="Это поле пока нельзя изменить"
                                        aria-invalid={!!error}
                                        aria-describedby={
                                          error
                                            ? `profile-${name}-error`
                                            : undefined
                                        }
                                      />
                                    ) : (
                                      <input
                                        id={`profile-${name}`}
                                        type={type}
                                        className="profile-form__field"
                                        placeholder={placeholder}
                                        autoComplete={autoComplete}
                                        readOnly={readOnly}
                                        title={
                                          readOnly
                                            ? "Это поле пока нельзя изменить"
                                            : undefined
                                        }
                                        aria-invalid={!!error}
                                        aria-describedby={
                                          error
                                            ? `profile-${name}-error`
                                            : undefined
                                        }
                                        {...register(name)}
                                      />
                                    )}
                                  </FormField>
                                );
                              },
                            )}
                          </div>

                          <div className="profile-form__actions">
                            <ExtraButton onClick={handleCancel}>
                              Отмена
                            </ExtraButton>

                            <MainActiveButton
                              type="submit"
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? "Сохранение..." : "Сохранить"}
                            </MainActiveButton>
                          </div>
                        </form>
                      </section>

                      <DeleteAccountSection />
                    </>
                  )}

                  {!isMentee && activeAccountTab === "profile" && (
                    <AboutEditor />
                  )}

                  {!isMentee && activeAccountTab === "services" && (
                    <ServicesTab />
                  )}
                </div>
              </div>
            )}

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
