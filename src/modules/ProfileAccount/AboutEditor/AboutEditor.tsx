import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { RiInformationLine } from "react-icons/ri";
import { toast } from "sonner";

const MarkdownEditor = lazy(() => import("@uiw/react-md-editor"));

import type { AboutFormErrors, AboutFormState } from "./types";
import {
  getUpdateProfileErrorMessage,
  getUserProfile,
  getUserProfileErrorMessage,
  updateMyProfile,
  type PublicProfile,
  type PublicProfileWorkExperience,
} from "../../../api/profile";
import { ExtraButton, MainActiveButton } from "../../../components/FormButtons";
import { FormField } from "../../../components/FormField/FormField";
import { Loader } from "../../../components/Loader/Loader";
import { TextArea } from "../../../components/TextArea/TextArea";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/TextElem/Title/TitleElem";
import { useAuth } from "../../../hooks/useAuth";
import { HelpTopicsEditor } from "../HelpTopicsEditor/HelpTopicsEditor";
import { WorkExperienceEditor } from "../WorkExperienceEditor/WorkExperienceEditor";
import "./AboutEditor.scss";

const getFormState = (profile: PublicProfile): AboutFormState => ({
  headline: profile.mentor_profile?.headline ?? "",
  about: profile.mentor_profile?.about ?? "",
  helpDescription: profile.mentor_profile?.help_description ?? "",
  helpTopics:
    profile.mentor_profile?.help_topics?.map((topic) => topic.name) ?? [],
  workExperiences: profile.mentor_profile?.work_experience ?? [],
  acceptingNewClients: profile.mentor_profile?.accepting_new_clients ?? true,
});

const getFormErrors = (
  headline: string,
  helpDescription: string,
): AboutFormErrors => {
  const errors: AboutFormErrors = {};

  if (!headline.trim()) {
    errors.headline = "Укажите заголовок профиля";
  }

  if (!helpDescription.trim()) {
    errors.helpDescription = "Опишите, с чем вы помогаете";
  }

  return errors;
};

export const AboutEditor = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [headline, setHeadline] = useState("");
  const [about, setAbout] = useState("");
  const [helpDescription, setHelpDescription] = useState("");
  const [helpTopics, setHelpTopics] = useState<string[]>([]);
  const [workExperiences, setWorkExperiences] = useState<
    PublicProfileWorkExperience[]
  >([]);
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
    setHelpDescription(state.helpDescription);
    setHelpTopics(state.helpTopics);
    setWorkExperiences(state.workExperiences);
    setAcceptingNewClients(state.acceptingNewClients);
    setFormErrors({});
  };

  const handleHeadlineChange = (value: string) => {
    setHeadline(value);

    if (formErrors.headline) {
      setFormErrors((prev) => ({ ...prev, headline: undefined }));
    }
  };

  const handleHelpDescriptionChange = (value: string) => {
    setHelpDescription(value);

    if (formErrors.helpDescription) {
      setFormErrors((prev) => ({ ...prev, helpDescription: undefined }));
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
        setHelpDescription(data.mentor_profile?.help_description ?? "");
        setHelpTopics(
          data.mentor_profile?.help_topics?.map((topic) => topic.name) ?? [],
        );
        setWorkExperiences(data.mentor_profile?.work_experience ?? []);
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
      setAbout(await file.text());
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile) return;

    const nextErrors = getFormErrors(headline, helpDescription);
    setSaveError(null);
    setFormErrors(nextErrors);

    if (nextErrors.headline || nextErrors.helpDescription) return;

    setIsSaving(true);

    try {
      const updatedProfile = await updateMyProfile({
        mentor_profile: {
          headline: headline.trim(),
          about,
          help_description: helpDescription.trim(),
          work_experience: workExperiences
            .map((item) => ({
              ...item,
              company_name: item.company_name.trim(),
              position: item.position.trim(),
              description: item.description?.trim() || null,
            }))
            .filter(
              (item) =>
                item.company_name ||
                item.position ||
                item.start_date ||
                item.description,
            ),
          accepting_new_clients: acceptingNewClients,
          help_topics: helpTopics,
        },
      });

      setProfile(updatedProfile);
      setHeadline(updatedProfile.mentor_profile?.headline ?? "");
      setAbout(updatedProfile.mentor_profile?.about ?? "");
      setHelpDescription(updatedProfile.mentor_profile?.help_description ?? "");
      setHelpTopics(
        updatedProfile.mentor_profile?.help_topics?.map(
          (topic) => topic.name,
        ) ?? [],
      );
      setWorkExperiences(updatedProfile.mentor_profile?.work_experience ?? []);
      setAcceptingNewClients(
        updatedProfile.mentor_profile?.accepting_new_clients ?? true,
      );
      setFormErrors({});
      setSavedState(getFormState(updatedProfile));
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
          >
            <div className="profile-about__textarea-wrap">
              <Suspense
                fallback={
                  <Loader label="Загрузка редактора…" variant="inline" />
                }
              >
                <MarkdownEditor
                  value={about}
                  onChange={(value) => setAbout(value ?? "")}
                  height={420}
                  preview="edit"
                  visibleDragbar={false}
                  data-color-mode="light"
                  className="profile-about__markdown-editor"
                  textareaProps={{
                    id: "profile-about",
                    placeholder: "Расскажите о себе...",
                    "aria-label": "Текст раздела Обо мне",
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
            label="Чем помогаю"
            htmlFor="profile-help-description"
            className="profile-about__field"
            labelClassName="profile-about__label"
            required
            error={formErrors.helpDescription}
            errorId="profile-help-description-error"
          >
            <TextArea
              id="profile-help-description"
              className="profile-about__textarea"
              value={helpDescription}
              onChange={handleHelpDescriptionChange}
              ariaLabel="Чем помогаю"
              ariaInvalid={Boolean(formErrors.helpDescription)}
              ariaDescribedBy={
                formErrors.helpDescription
                  ? "profile-help-description-error"
                  : undefined
              }
              placeholder="Опишите, с какими задачами вы помогаете..."
            />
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
