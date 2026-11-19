import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { RiInformationLine } from "react-icons/ri";
import { toast } from "sonner";

const MarkdownEditor = lazy(() => import("@uiw/react-md-editor"));

import type { AboutFormErrors, AboutFormState, ContactDraft } from "./types";
import {
  getUpdateProfileErrorMessage,
  getUserProfile,
  getUserProfileErrorMessage,
  updateMyProfile,
  type ProfileContact,
  type PublicProfile,
  type PublicProfileWorkExperience,
} from "../../../api/profile";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { FormField } from "../../../components/ui/FormField/FormField";
import { Loader } from "../../../components/ui/Loader/Loader";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { useAuth } from "../../../hooks/useAuth";
import {
  getProfileContactLink,
  getProfileContactPlatform,
} from "../../ProfileContacts";
import { ContactsEditor } from "../ContactsEditor/ContactsEditor";
import { HelpTopicsEditor } from "../HelpTopicsEditor/HelpTopicsEditor";
import { WorkExperienceEditor } from "../WorkExperienceEditor/WorkExperienceEditor";
import "./AboutEditor.scss";

const getContactDrafts = (
  contacts: ProfileContact[] | null | undefined,
): ContactDraft[] =>
  (contacts ?? []).flatMap((contact) =>
    Object.entries(contact)
      .filter(([, value]) => typeof value === "string" && value.trim())
      .map(([key, value]) => ({
        id: crypto.randomUUID(),
        key: key.trim(),
        value: value.trim(),
        isCustom: !getProfileContactPlatform(key),
      })),
  );

const toProfileContacts = (drafts: ContactDraft[]): ProfileContact[] =>
  drafts
    .map(({ key, value }) => {
      const normalizedKey = key.trim();
      const normalizedValue = value.trim();

      if (!normalizedKey || !normalizedValue) return null;

      const contactLink = getProfileContactLink(normalizedKey, normalizedValue);
      const href =
        contactLink?.href ??
        (/^https?:\/\//i.test(normalizedValue)
          ? normalizedValue
          : `https://${normalizedValue}`);

      return { [normalizedKey]: href };
    })
    .filter((contact): contact is ProfileContact => contact !== null);

const getFormState = (profile: PublicProfile): AboutFormState => ({
  headline: profile.mentor_profile?.headline ?? "",
  about: profile.mentor_profile?.about ?? "",
  helpTopics: profile.mentor_profile?.help_topics ?? [],
  workExperiences: profile.mentor_profile?.work_experience ?? [],
  contacts: getContactDrafts(
    profile.mentor_profile?.contacts ?? profile.contacts,
  ),
  acceptingNewClients: profile.mentor_profile?.accepting_new_clients ?? true,
});

const getFormErrors = (headline: string, about: string): AboutFormErrors => {
  const errors: AboutFormErrors = {};

  if (!headline.trim()) {
    errors.headline = "Укажите заголовок профиля";
  }

  if (!about.trim()) {
    errors.about = "Заполните раздел «Обо мне»";
  }

  return errors;
};

export const AboutEditor = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [headline, setHeadline] = useState("");
  const [about, setAbout] = useState("");
  const [helpTopics, setHelpTopics] = useState<string[]>([]);
  const [workExperiences, setWorkExperiences] = useState<
    PublicProfileWorkExperience[]
  >([]);
  const [contacts, setContacts] = useState<ContactDraft[]>([]);
  const [acceptingNewClients, setAcceptingNewClients] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<AboutFormErrors>({});
  const [savedState, setSavedState] = useState<AboutFormState | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyFormState = (state: AboutFormState) => {
    setHeadline(state.headline);
    setAbout(state.about);
    setHelpTopics(state.helpTopics);
    setWorkExperiences(state.workExperiences);
    setContacts(state.contacts);
    setAcceptingNewClients(state.acceptingNewClients);
    setFormErrors({});
  };

  const handleHeadlineChange = (value: string) => {
    setHeadline(value);

    if (formErrors.headline) {
      setFormErrors((prev) => ({ ...prev, headline: undefined }));
    }
  };

  const handleAboutChange = (value: string) => {
    setAbout(value);

    if (formErrors.about && value.trim()) {
      setFormErrors((prev) => ({ ...prev, about: undefined }));
    }
  };

  useEffect(() => {
    if (!user) return;

    let isCancelled = false;

    const loadProfile = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const data = await getUserProfile(user.id);

        if (isCancelled) return;

        setProfile(data);
        setHeadline(data.mentor_profile?.headline ?? "");
        setAbout(data.mentor_profile?.about ?? "");
        setHelpTopics(data.mentor_profile?.help_topics ?? []);
        setWorkExperiences(data.mentor_profile?.work_experience ?? []);
        setContacts(
          getContactDrafts(data.mentor_profile?.contacts ?? data.contacts),
        );
        setAcceptingNewClients(
          data.mentor_profile?.accepting_new_clients ?? true,
        );
        setFormErrors({});
        setSavedState(getFormState(data));
      } catch (error) {
        if (!isCancelled) setLoadError(getUserProfileErrorMessage(error));
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [user, reloadKey]);

  const handleFileLoad = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];

    if (!file) return;

    try {
      const text = await file.text();
      handleAboutChange(text);
      toast.success("Markdown-файл загружен");
    } catch {
      toast.error("Не удалось прочитать файл");
    } finally {
      event.currentTarget.value = "";
    }
  };

  const handleCancel = () => {
    if (!savedState) return;

    applyFormState(savedState);
    setSaveError(null);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile) return;

    const nextErrors = getFormErrors(headline, about);
    setSaveError(null);
    setFormErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);

    try {
      const contactsPayload = toProfileContacts(contacts);
      const updatedProfile = await updateMyProfile({
        mentor_profile: {
          headline: headline.trim(),
          about: about.trim(),
          work_experience: workExperiences
            .map((item) => ({
              ...item,
              company_name: item.company_name.trim(),
              position: item.position.trim(),
              description: item.description?.trim() || null,
            }))
            .filter(
              (item) => item.company_name && item.position && item.start_date,
            ),
          accepting_new_clients: acceptingNewClients,
          help_topics: helpTopics,
          contacts: contactsPayload,
        },
      });
      const profileWithContacts: PublicProfile = {
        ...updatedProfile,
        mentor_profile: updatedProfile.mentor_profile
          ? {
              ...updatedProfile.mentor_profile,
              contacts:
                updatedProfile.mentor_profile.contacts ?? contactsPayload,
            }
          : null,
      };

      setProfile(profileWithContacts);
      setHeadline(profileWithContacts.mentor_profile?.headline ?? "");
      setAbout(profileWithContacts.mentor_profile?.about ?? "");
      setHelpTopics(profileWithContacts.mentor_profile?.help_topics ?? []);
      setWorkExperiences(
        profileWithContacts.mentor_profile?.work_experience ?? [],
      );
      setContacts(
        getContactDrafts(
          profileWithContacts.mentor_profile?.contacts ??
            profileWithContacts.contacts,
        ),
      );
      setAcceptingNewClients(
        profileWithContacts.mentor_profile?.accepting_new_clients ?? true,
      );
      setFormErrors({});
      setSavedState(getFormState(profileWithContacts));
      toast.success("Профиль сохранён");
    } catch (error) {
      setSaveError(getUpdateProfileErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="profile-about" aria-label="Обо мне">
      <div className="profile-about__head">
        <div className="profile-about__intro">
          <TitleElem level={2} className="profile-about__title">
            Публичный профиль
          </TitleElem>
        </div>
      </div>

      {isLoading && (
        <DescriptionElem className="profile-about__state">
          Загрузка профиля…
        </DescriptionElem>
      )}

      {!isLoading && loadError && (
        <div className="profile-about__state">
          <DescriptionElem>{loadError}</DescriptionElem>
          <MainActiveButton onClick={() => setReloadKey((prev) => prev + 1)}>
            Повторить
          </MainActiveButton>
        </div>
      )}

      {!isLoading && !loadError && (
        <form
          id="profile-about-form"
          className="profile-about__form"
          onSubmit={handleSubmit}
          noValidate
        >
          <FormField
            label="Заголовок"
            htmlFor="profile-headline"
            className="profile-about__field"
            labelClassName="profile-about__label"
            required
            error={formErrors.headline}
            errorId="profile-headline-error"
          >
            <input
              id="profile-headline"
              type="text"
              className="profile-about__input"
              value={headline}
              onChange={(event) => handleHeadlineChange(event.target.value)}
              placeholder="Например: Senior Product Analyst"
              maxLength={150}
              aria-invalid={Boolean(formErrors.headline)}
              aria-describedby={
                formErrors.headline ? "profile-headline-error" : undefined
              }
            />
          </FormField>

          <FormField
            label="Обо мне"
            htmlFor="profile-about"
            className="profile-about__field"
            labelClassName="profile-about__label"
            required
            error={formErrors.about}
            errorId="profile-about-error"
          >
            <div className="profile-about__textarea-wrap">
              <Suspense
                fallback={
                  <Loader label="Загрузка редактора…" variant="inline" />
                }
              >
                <MarkdownEditor
                  value={about}
                  onChange={(value) => handleAboutChange(value ?? "")}
                  height={420}
                  preview="edit"
                  visibleDragbar={false}
                  data-color-mode="light"
                  className="profile-about__markdown-editor"
                  textareaProps={{
                    id: "profile-about",
                    placeholder: "Расскажите о себе...",
                    "aria-label": "Текст раздела Обо мне",
                    "aria-invalid": Boolean(formErrors.about),
                    "aria-describedby": formErrors.about
                      ? "profile-about-error"
                      : undefined,
                    maxLength: 5500,
                    style: { paddingBottom: 62 },
                  }}
                />
              </Suspense>

              <ExtraButton
                className="profile-about__upload"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
              >
                Загрузить .md
              </ExtraButton>
            </div>
          </FormField>

          <FormField
            label="Опыт работы"
            className="profile-about__field"
            labelClassName="profile-about__label"
          >
            <WorkExperienceEditor
              items={workExperiences}
              onChange={setWorkExperiences}
            />
          </FormField>

          <FormField
            label="Темы помощи"
            className="profile-about__field"
            labelClassName="profile-about__label"
          >
            <HelpTopicsEditor topics={helpTopics} onChange={setHelpTopics} />
          </FormField>

          <FormField
            label="Контакты"
            className="profile-about__field"
            labelClassName="profile-about__label"
          >
            <ContactsEditor contacts={contacts} onChange={setContacts} />
          </FormField>

          <label className="profile-about__switch">
            <input
              type="checkbox"
              className="profile-about__switch-input"
              checked={acceptingNewClients}
              onChange={(event) => setAcceptingNewClients(event.target.checked)}
            />

            <span
              className="profile-about__switch-control"
              aria-hidden="true"
            />

            <span className="profile-about__switch-text">
              <span className="profile-about__switch-title">
                Открыт к новым клиентам
              </span>
              <span
                className="profile-about__switch-info"
                title="Если выключить, в профиле появится статус «Новых работ не принимает»."
                role="img"
                aria-label="Если выключить, в профиле появится статус «Новых работ не принимает»."
                onClick={(event) => event.preventDefault()}
              >
                <RiInformationLine size={16} aria-hidden="true" />
              </span>
            </span>
          </label>

          {saveError && (
            <span className="profile-about__error" role="alert">
              {saveError}
            </span>
          )}

          <div className="profile-about__actions">
            <ExtraButton onClick={handleCancel} disabled={isSaving}>
              Отмена
            </ExtraButton>

            <MainActiveButton type="submit" disabled={isSaving}>
              {isSaving ? "Сохранение..." : "Сохранить"}
            </MainActiveButton>
          </div>
        </form>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,text/markdown,text/plain"
        className="visually-hidden"
        onChange={handleFileLoad}
      />
    </section>
  );
};
