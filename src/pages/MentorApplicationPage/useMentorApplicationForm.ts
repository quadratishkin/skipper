import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import {
  getCurrentMonth,
  getStep1Errors,
  getStep2Errors,
  getStep3Errors,
  type FormErrors,
  type Step,
} from "./mentorApplicationValidation";
import { trackGoal } from "../../analytics/metrika";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  createMentorApplication,
  deleteMentorApplication,
  getMentorApplication,
  updateMentorApplication,
  type MentorApplicationStatus,
  type UpdateMentorApplicationPayload,
} from "../../api/mentorApplications";
import { ROUTES } from "../../constants/routes";
import { INDUSTRIES_WITH_SKILLS_DATA } from "../../data/industriesWithSkills";
import { USE_MOCKS } from "../../mocks";
import { getMentorApplicationById } from "../../mocks/mentorApplications";
import { PROFILE_MENTOR_REQUESTS } from "../../mocks/profileData";
import type {
  MentorApplicationFormState,
  WorkExperienceValues,
} from "../../types/mentorApplication";
import { toMentorApplicationFormState } from "../../utils/mentorApplication";

export type MentorApplicationForm = ReturnType<typeof useMentorApplicationForm>;

const createWorkExperience = (id: string): WorkExperienceValues => ({
  id,
  company: "",
  position: "",
  startDate: "",
  endDate: "",
  isCurrentJob: false,
  experience: "",
});

export const useMentorApplicationForm = () => {
  const { applicationId } = useParams<{ applicationId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const initialApplication = USE_MOCKS
    ? getMentorApplicationById(applicationId)
    : null;
  const initialMockRequest =
    USE_MOCKS && applicationId
      ? PROFILE_MENTOR_REQUESTS.find(
          (request) => request.id === Number(applicationId),
        )
      : undefined;
  const draft = location.state as MentorApplicationFormState | null;
  const isEditMode = Boolean(applicationId);
  const applicationIdNumber = Number(applicationId);
  const isValidApplicationId =
    Number.isInteger(applicationIdNumber) && applicationIdNumber > 0;
  const initialIndustry = draft?.industry ?? initialApplication?.industry ?? "";
  const initialBirthDate =
    draft?.birthDate ?? initialApplication?.birthDate ?? "";
  const initialSkills = draft?.skills ?? initialApplication?.skills ?? [];
  const initialGeneralExperience =
    draft?.generalExperience ?? initialApplication?.generalExperience ?? "";
  const initialWorkExperiences =
    draft?.workExperiences ?? initialApplication?.workExperiences ?? [];
  const initialFileName = draft ? null : (initialApplication?.fileName ?? null);

  const [step, setStep] = useState<Step>(1);
  const [industry, setIndustry] = useState(initialIndustry);
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [skills, setSkills] = useState<string[]>(() => initialSkills);
  const [skillQuery, setSkillQuery] = useState("");
  const [generalExperience, setGeneralExperience] = useState(
    initialGeneralExperience,
  );
  const [workExperiences, setWorkExperiences] = useState<
    WorkExperienceValues[]
  >(() => initialWorkExperiences.map((item) => ({ ...item })));
  const [isWorkExperienceOpen, setIsWorkExperienceOpen] = useState(
    () => initialWorkExperiences.length > 0,
  );
  const [existingFileName, setExistingFileName] = useState<string | null>(
    initialFileName,
  );
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationStatus, setApplicationStatus] =
    useState<MentorApplicationStatus | null>(
      initialMockRequest?.status ?? null,
    );
  const [adminComment, setAdminComment] = useState(
    initialMockRequest?.adminComment ?? "",
  );
  const [isApplicationLoading, setIsApplicationLoading] = useState(
    isEditMode && !USE_MOCKS && isValidApplicationId,
  );
  const industriesWithSkills = INDUSTRIES_WITH_SKILLS_DATA;
  const submitInFlightRef = useRef(false);
  const experienceIdRef = useRef(
    initialWorkExperiences.length > 0
      ? Math.max(
          ...initialWorkExperiences.map(
            (item) => Number(item.id.replace(/\D/g, "")) || 0,
          ),
        ) + 1
      : 1,
  );

  const currentMonth = getCurrentMonth();
  const selectedIndustry = industriesWithSkills.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills =
    selectedIndustry?.skills.map((skill) => skill.name) ?? [];

  useEffect(() => {
    if (!isEditMode || USE_MOCKS) return;

    if (!isValidApplicationId) {
      toast.error("Некорректный ID заявки");
      return;
    }

    let isCancelled = false;

    const loadApplication = async () => {
      setIsApplicationLoading(true);

      try {
        const application = await getMentorApplication(applicationIdNumber);

        if (isCancelled) return;

        if (application.status !== "new" && application.status !== "rejected") {
          toast.error("В текущем статусе редактирование запрещено");
          navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
          return;
        }

        setApplicationStatus(application.status);
        setAdminComment(application.comment ?? "");

        const formState = toMentorApplicationFormState(application);

        setIndustry(formState.industry);
        setSkills(formState.skills);
        setGeneralExperience(formState.generalExperience ?? "");
        setWorkExperiences(formState.workExperiences);
        setIsWorkExperienceOpen(formState.workExperiences.length > 0);
        experienceIdRef.current =
          formState.workExperiences.length > 0
            ? Math.max(
                ...formState.workExperiences.map(
                  (item) => Number(item.id.replace(/\D/g, "")) || 0,
                ),
              ) + 1
            : 1;
      } catch (error) {
        if (!isCancelled) {
          toast.error(getApiErrorMessage(error, "Не удалось загрузить заявку"));
        }
      } finally {
        if (!isCancelled) setIsApplicationLoading(false);
      }
    };

    void loadApplication();

    return () => {
      isCancelled = true;
    };
  }, [applicationIdNumber, isEditMode, isValidApplicationId, navigate]);

  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!(field in prev)) return prev;

      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleNext = () => {
    setStep((current) => (current < 3 ? ((current + 1) as Step) : current));
  };

  const handleBack = () => {
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  };

  const handleIndustryUpdate = (value: string) => {
    setIndustry(value);
    clearError("industry");

    if (value !== industry) {
      setSkills([]);
      setSkillQuery("");
      clearError("skills");
    }
  };

  const handleBirthDateChange = (value: string) => {
    setBirthDate(value);

    const nextErrors = getStep1Errors(
      industry,
      value,
      industriesWithSkills.map((item) => item.industry),
    );

    setErrors((prev) => {
      const next = { ...prev };

      if (nextErrors.birthDate) {
        next.birthDate = nextErrors.birthDate;
      } else {
        delete next.birthDate;
      }

      return next;
    });
  };

  const handleAddWorkExperience = () => {
    const id = `experience-${experienceIdRef.current}`;
    experienceIdRef.current += 1;
    setIsWorkExperienceOpen(true);
    setWorkExperiences((prev) => [...prev, createWorkExperience(id)]);
  };

  const handleToggleWorkExperience = () => {
    if (isWorkExperienceOpen) {
      setIsWorkExperienceOpen(false);
      return;
    }

    setIsWorkExperienceOpen(true);
    const id = `experience-${experienceIdRef.current}`;
    experienceIdRef.current += 1;
    setWorkExperiences((prev) =>
      prev.length > 0 ? prev : [createWorkExperience(id)],
    );
  };

  const handleRemoveWorkExperience = (id: string) => {
    if (workExperiences.length === 1) {
      setIsWorkExperienceOpen(false);
    }

    setWorkExperiences((prev) => prev.filter((item) => item.id !== id));
    setErrors((prev) => {
      const next = { ...prev };
      const prefix = `${id}.`;

      Object.keys(next).forEach((key) => {
        if (key.startsWith(prefix)) delete next[key];
      });

      return next;
    });
  };

  const updateWorkExperience = (
    id: string,
    patch: Partial<WorkExperienceValues>,
    errorField?: string,
  ) => {
    setWorkExperiences((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );

    if (errorField) clearError(errorField);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    setExistingFileName(null);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setExistingFileName(null);
  };

  const handleSubmit = async () => {
    const step1Errors = getStep1Errors(
      industry,
      birthDate,
      industriesWithSkills.map((item) => item.industry),
    );
    const step2Errors = getStep2Errors(skills);
    const step3Errors = getStep3Errors(
      generalExperience,
      isWorkExperienceOpen ? workExperiences : [],
    );

    setErrors({ ...step1Errors, ...step2Errors, ...step3Errors });

    if (Object.keys(step1Errors).length > 0) {
      setStep(1);
      return;
    }

    if (Object.keys(step2Errors).length > 0) {
      setStep(2);
      return;
    }

    if (Object.keys(step3Errors).length > 0) {
      setStep(3);
      return;
    }

    const currentIndustry = industriesWithSkills.find(
      (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
    );

    if (!currentIndustry) {
      setErrors({ industry: "Выберите отрасль из списка" });
      setStep(1);
      return;
    }

    const industryId = currentIndustry.id;

    const skillIds = skills
      .map(
        (skill) =>
          currentIndustry.skills.find(
            (option) =>
              option.name.toLowerCase() === skill.trim().toLowerCase(),
          )?.id,
      )
      .filter((id): id is number => typeof id === "number");

    if (skillIds.length !== skills.length) {
      setErrors({ skills: "Выберите навыки из списка" });
      setStep(2);
      return;
    }

    const details: UpdateMentorApplicationPayload = {
      industry_id: industryId,
      skill_ids: skillIds,
      date_of_birth: birthDate,
      applicant_comment: generalExperience.trim(),
      work_experience: (isWorkExperienceOpen ? workExperiences : []).map(
        ({
          company,
          position,
          startDate,
          endDate,
          isCurrentJob,
          experience,
        }) => ({
          company_name: company.trim(),
          position: position.trim(),
          start_date: startDate,
          end_date: isCurrentJob ? null : endDate || null,
          description: experience.trim() || null,
        }),
      ),
    };

    const createPayload = {
      ...details,
      date_of_birth: birthDate,
      applicant_comment: generalExperience.trim(),
    };

    if (submitInFlightRef.current) return;

    try {
      submitInFlightRef.current = true;
      setIsSubmitting(true);

      if (isEditMode) {
        if (USE_MOCKS) {
          toast.success(
            applicationStatus === "rejected"
              ? "Заявка отправлена повторно (демо-режим)"
              : "Изменения сохранены (демо-режим)",
          );
        } else {
          if (!isValidApplicationId) {
            toast.error("Некорректный ID заявки");
            return;
          }

          if (applicationStatus === "rejected") {
            await deleteMentorApplication(applicationIdNumber);
            await createMentorApplication(createPayload);
            trackGoal("mentor_application_submitted");
            toast.success("Отклонённая заявка удалена, новая отправлена");
          } else {
            await updateMentorApplication(applicationIdNumber, details);
            toast.success("Изменения сохранены");
          }
        }
      } else {
        if (!USE_MOCKS) {
          await createMentorApplication(createPayload);
        }

        trackGoal("mentor_application_submitted");
        toast.success(
          USE_MOCKS ? "Заявка отправлена (демо-режим)" : "Заявка отправлена",
        );
      }

      navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          isEditMode
            ? "Не удалось сохранить изменения"
            : "Не удалось отправить заявку",
        ),
      );
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    step,
    industry,
    birthDate,
    skills,
    skillQuery,
    setSkillQuery,
    setSkills,
    generalExperience,
    setGeneralExperience,
    workExperiences,
    isWorkExperienceOpen,
    certificateFile: file,
    existingFileName,
    errors,
    isSubmitting,
    applicationStatus,
    adminComment,
    isApplicationLoading,
    isEditMode,
    currentMonth,
    selectedIndustry,
    availableSkills,
    handleNext,
    handleBack,
    handleStepChange: setStep,
    handleIndustryUpdate,
    handleBirthDateChange,
    handleAddWorkExperience,
    handleToggleWorkExperience,
    handleRemoveWorkExperience,
    updateWorkExperience,
    handleFileChange,
    handleRemoveFile,
    handleSubmit,
    clearError,
  };
};
