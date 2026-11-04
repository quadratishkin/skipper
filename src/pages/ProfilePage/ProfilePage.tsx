import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  RiCheckLine,
  RiCloseLine,
  RiFileList3Line,
  RiInformationLine,
  RiPencilLine,
  RiSettings3Line,
  RiSubtractLine,
  RiTimeLine,
  RiUser3Line,
  RiUserStarLine,
} from "react-icons/ri";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

import { profileSchema, type ProfileForm } from "./profileSchema";
import { ApiError } from "../../api/ApiError";
import {
  deleteAvatar,
  getAvatarErrorMessage,
  updateMe,
  uploadAvatar,
  type UpdateUserPayload,
  type User,
} from "../../api/auth";
import type { PublicProfile } from "../../api/profile";
import { ProfileOverview } from "../../components/ProfileOverview/ProfileOverview";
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
import {
  PROFILE_MENTOR_REQUESTS,
  type ProfileMentorRequestStatus,
} from "../../data/ProfileData";
import { useAuth } from "../../hooks/useAuth";
import "./ProfilePage.scss";

const PROFILE_TABS = [
  {
    id: "overview",
    label: "Моя страница",
    icon: RiUser3Line,
  },
  {
    id: "mentorship",
    label: "Менторство",
    icon: RiUserStarLine,
  },
  {
    id: "requests",
    label: "Мои заявки",
    icon: RiFileList3Line,
  },
  {
    id: "settings",
    label: "Личные данные",
    icon: RiSettings3Line,
  },
] as const;

type ProfileTab = (typeof PROFILE_TABS)[number]["id"];

type ProfileLocationState = {
  profileTab?: ProfileTab;
};

const PROFILE_FIELDS: Array<{
  name: keyof ProfileForm;
  label: string;
  type: "text" | "email" | "tel" | "date";
  placeholder: string;
  autoComplete: string;
  wide?: boolean;
  readOnly?: boolean;
}> = [
  {
    name: "name",
    label: "Имя",
    type: "text",
    placeholder: "Иван",
    autoComplete: "given-name",
  },
  {
    name: "surname",
    label: "Фамилия",
    type: "text",
    placeholder: "Иванов",
    autoComplete: "family-name",
  },
  {
    name: "date",
    label: "Дата рождения",
    type: "date",
    placeholder: "",
    autoComplete: "bday",
    readOnly: true,
  },
  {
    name: "phone",
    label: "Телефон",
    type: "tel",
    placeholder: "+79991234567",
    autoComplete: "tel",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "ivan@example.com",
    autoComplete: "email",
    wide: true,
    readOnly: true,
  },
];

const MENTOR_REQUEST_STATUS_LABELS: Record<ProfileMentorRequestStatus, string> =
  {
    pending: "На рассмотрении",
    approved: "Принято",
    rejected: "Отклонено",
  };

// Email и дата рождения пока доступны только для чтения.
const getProfileValues = (
  user: User | null,
  acceptingNewClients = true,
): ProfileForm => ({
  name: user?.name ?? "",
  surname: user?.last_name ?? "",
  date: user?.date_of_birth ?? "",
  email: user?.email ?? "",
  phone: user?.phone_number ?? "",
  acceptingNewClients,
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

const formatRequestDate = (value: string): string =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));

const formatBudget = (request: MenteeRequest): string => {
  if (
    request.budgetUnknown ||
    (request.budgetFrom == null && request.budgetTo == null)
  ) {
    return "Затрудняюсь указать";
  }

  const formatter = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });

  if (request.budgetFrom != null && request.budgetTo != null) {
    return `${formatter.format(request.budgetFrom)} — ${formatter.format(
      request.budgetTo,
    )}`;
  }

  if (request.budgetFrom != null) {
    return `от ${formatter.format(request.budgetFrom)}`;
  }

  return `до ${formatter.format(request.budgetTo ?? 0)}`;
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

const createAvatarPreviewUrl = async (file: File) => {
  const isSvg =
    file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");

  if (!isSvg) {
    return URL.createObjectURL(file);
  }

  try {
    const source = await file.text();
    const document = new DOMParser().parseFromString(source, "image/svg+xml");
    const svg = document.documentElement;

    if (
      svg.tagName.toLowerCase() !== "svg" ||
      document.querySelector("parsererror")
    ) {
      return URL.createObjectURL(file);
    }

    // У SVG без viewBox контент не масштабируется вместе с <img>.
    if (!svg.getAttribute("viewBox")) {
      const width = Number.parseFloat(svg.getAttribute("width") ?? "");
      const height = Number.parseFloat(svg.getAttribute("height") ?? "");

      if (
        Number.isFinite(width) &&
        Number.isFinite(height) &&
        width > 0 &&
        height > 0
      ) {
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      }
    }

    svg.removeAttribute("width");
    svg.removeAttribute("height");

    const normalizedSvg = new XMLSerializer().serializeToString(svg);
    return URL.createObjectURL(
      new Blob([normalizedSvg], { type: "image/svg+xml" }),
    );
  } catch {
    return URL.createObjectURL(file);
  }
};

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
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const [mentorRequests, setMentorRequests] = useState(PROFILE_MENTOR_REQUESTS);
  const [menteeRequests, setMenteeRequests] = useState<MenteeRequest[]>(() =>
    user ? getMenteeRequests(user.id) : [],
  );
  const [acceptingNewClients, setAcceptingNewClients] = useState(true);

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
    defaultValues: getProfileValues(user, acceptingNewClients),
  });

  const phoneValue = useWatch({ control, name: "phone" });
  const visibleProfileFields = PROFILE_FIELDS.filter(({ name }) =>
    hasProfileFieldValue(user, name),
  );

  useEffect(() => {
    reset((values) => getProfileValues(user, values.acceptingNewClients));
  }, [user, reset]);

  // Освобождаем blob-URL превью при замене или размонтировании
  useEffect(() => {
    if (!avatarOverride?.startsWith("blob:")) return;

    return () => URL.revokeObjectURL(avatarOverride);
  }, [avatarOverride]);

  const publicProfile: PublicProfile = {
    id: user?.id ?? 0,
    name: user?.name ?? "",
    last_name: user?.last_name ?? "",
    avatar_url: user?.avatar_url ?? null,
    mentor_profile: null,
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

    const previewUrl = await createAvatarPreviewUrl(file);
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
    reset(getProfileValues(user, acceptingNewClients));
  };

  const onSubmit = async (values: ProfileForm) => {
    const patch = getProfilePatch(user, values);
    const hasProfileChanges = Object.keys(patch).length > 0;
    const hasStatusChanges = values.acceptingNewClients !== acceptingNewClients;

    if (!hasProfileChanges && !hasStatusChanges) {
      toast.info("Изменений нет");
      return;
    }

    try {
      if (hasProfileChanges) {
        const updatedUser = await updateMe(patch);

        if (user) {
          setUser({ ...user, ...patch, ...(updatedUser ?? {}) });
        } else if (updatedUser) {
          setUser(updatedUser);
        }
      }

      setAcceptingNewClients(values.acceptingNewClients);
      toast.success("Изменения сохранены");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Не удалось сохранить изменения",
      );
    }
  };

  const handleEditRequest = (requestId: number) => {
    navigate(ROUTES.editMentorApplication(requestId));
  };

  const handleDeleteRequest = (requestId: number) => {
    setMentorRequests((prev) =>
      prev.filter((request) => request.id !== requestId),
    );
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
          <aside className="profile-sidebar" aria-label="Разделы профиля">
            <DescriptionElem className="profile-sidebar__title">
              Меню
            </DescriptionElem>

            <nav
              className="profile-sidebar__nav"
              aria-label="Навигация по профилю"
            >
              {PROFILE_TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;

                return (
                  <button
                    key={id}
                    type="button"
                    className={`profile-sidebar__item${
                      isActive ? " profile-sidebar__item--active" : ""
                    }`}
                    onClick={() => handleTabChange(id)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="profile__main">
            {activeTab === "overview" && (
              <ProfileOverview
                profile={publicProfile}
                displayName={displayName}
                avatarSrc={avatarPreview}
                onAvatarChange={() => fileInputRef.current?.click()}
                onAvatarDelete={handleDeleteAvatar}
                onBecomeMentor={handleBecomeMentor}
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

                    {mentorRequests.length > 0 ? (
                      mentorRequests.map((request) => (
                        <div className="profile-requests__row" key={request.id}>
                          <span className="profile-requests__industry">
                            {request.industry}
                          </span>

                          <span
                            className={`profile-requests__status profile-requests__status--${request.status}`}
                            title={MENTOR_REQUEST_STATUS_LABELS[request.status]}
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
                              ) : (
                                <RiTimeLine size={14} />
                              )}
                            </span>
                            <span className="profile-requests__status-label">
                              {MENTOR_REQUEST_STATUS_LABELS[request.status]}
                            </span>
                          </span>

                          <div className="profile-requests__actions">
                            <button
                              type="button"
                              className="profile-requests__action profile-requests__action--edit"
                              onClick={() => handleEditRequest(request.id)}
                              title="Редактировать заявку"
                              aria-label="Редактировать заявку"
                            >
                              <RiPencilLine size={16} aria-hidden="true" />
                              <span className="profile-requests__action-label">
                                Редактировать
                              </span>
                            </button>
                            <button
                              type="button"
                              className="profile-requests__action profile-requests__action--delete"
                              onClick={() => handleDeleteRequest(request.id)}
                              title="Удалить заявку"
                              aria-label="Удалить заявку"
                            >
                              <RiCloseLine size={16} aria-hidden="true" />
                              <span className="profile-requests__action-label">
                                Удалить
                              </span>
                            </button>
                          </div>
                        </div>
                      ))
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
              <div className="profile-tab-content">
                <div className="profile-page-head profile-page-head--with-action">
                  <TitleElem level={1} className="profile-page-head__title">
                    Мои заявки
                  </TitleElem>

                  <button
                    type="button"
                    className="profile-page-head__action"
                    onClick={() => navigate(ROUTES.createRequest)}
                  >
                    Создать заявку
                  </button>
                </div>

                {menteeRequests.length === 0 ? (
                  <section className="profile-block mentee-requests__empty">
                    <TitleElem level={2} className="profile-block__title">
                      Заявок пока нет
                    </TitleElem>

                    <DescriptionElem className="mentee-requests__empty-text">
                      Создайте заявку — менторы с подходящим опытом смогут
                      откликнуться на вашу задачу.
                    </DescriptionElem>
                  </section>
                ) : (
                  <div className="mentee-requests">
                    {menteeRequests.map((request) => (
                      <article className="mentee-request" key={request.id}>
                        <div className="mentee-request__head">
                          <div className="mentee-request__heading">
                            <TitleElem
                              level={3}
                              className="mentee-request__title"
                            >
                              {request.title}
                            </TitleElem>
                            <DescriptionElem className="mentee-request__industry">
                              {request.industry}
                            </DescriptionElem>
                          </div>

                          {request.deadline && (
                            <span className="mentee-request__deadline">
                              Актуальна до {formatRequestDate(request.deadline)}
                            </span>
                          )}
                        </div>

                        {request.skills.length > 0 && (
                          <ul className="mentee-request__skills">
                            {request.skills.map((skill) => (
                              <li className="mentee-request__skill" key={skill}>
                                {skill}
                              </li>
                            ))}
                          </ul>
                        )}

                        <DescriptionElem className="mentee-request__description">
                          {request.description}
                        </DescriptionElem>

                        <span className="mentee-request__budget">
                          Бюджет: {formatBudget(request)}
                        </span>

                        <span className="mentee-request__created">
                          Создана {formatRequestDate(request.createdAt)}
                        </span>

                        <div className="mentee-request__actions">
                          <button
                            type="button"
                            className="mentee-request__action mentee-request__action--edit"
                            onClick={() => handleEditMenteeRequest(request.id)}
                          >
                            <RiPencilLine size={16} aria-hidden="true" />
                            Редактировать
                          </button>

                          <button
                            type="button"
                            className="mentee-request__action mentee-request__action--delete"
                            onClick={() =>
                              handleDeleteMenteeRequest(request.id)
                            }
                          >
                            <RiCloseLine size={16} aria-hidden="true" />
                            Удалить
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="profile-tab-content">
                <div className="profile-page-head">
                  <TitleElem level={1} className="profile-page-head__title">
                    Личные данные
                  </TitleElem>
                </div>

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
                            <div
                              key={name}
                              className={`profile-form__input${
                                wide ? " profile-form__input--wide" : ""
                              }`}
                            >
                              <div className="profile-form__label-row">
                                <label
                                  className="profile-form__label"
                                  htmlFor={`profile-${name}`}
                                >
                                  {label}
                                </label>

                                {name === "phone" && (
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
                                )}
                              </div>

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
                                  error ? `profile-${name}-error` : undefined
                                }
                                {...register(name)}
                              />

                              {error && (
                                <span
                                  id={`profile-${name}-error`}
                                  className="profile-form__error"
                                >
                                  {error.message}
                                </span>
                              )}
                            </div>
                          );
                        },
                      )}
                      <label className="profile-form__switch">
                        <input
                          type="checkbox"
                          className="profile-form__switch-input"
                          {...register("acceptingNewClients")}
                        />

                        <span
                          className="profile-form__switch-control"
                          aria-hidden="true"
                        />

                        <span className="profile-form__switch-text">
                          <span className="profile-form__switch-title-row">
                            <span className="profile-form__switch-title">
                              Открыт к новым клиентам
                            </span>
                            <span
                              className="profile-form__switch-info"
                              title="Если выключить, в профиле появится статус «Новых работ не принимает»."
                              role="img"
                              aria-label="Если выключить, в профиле появится статус «Новых работ не принимает»."
                              onClick={(event) => event.preventDefault()}
                            >
                              <RiInformationLine size={16} aria-hidden="true" />
                            </span>
                          </span>
                        </span>
                      </label>
                    </div>

                    <div className="profile-form__actions">
                      <button
                        type="button"
                        className="profile-form__btn profile-form__btn--cancel"
                        onClick={handleCancel}
                      >
                        Отмена
                      </button>

                      <button
                        type="submit"
                        className="profile-form__btn profile-form__btn--save"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Сохранение..." : "Сохранить"}
                      </button>
                    </div>
                  </form>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="visually-hidden"
      />
    </div>
  );
};
