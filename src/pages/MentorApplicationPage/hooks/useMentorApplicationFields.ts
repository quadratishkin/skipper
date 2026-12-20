import { useRef, useState } from "react";

import { useAuth } from "../../../hooks/useAuth";
import { useIndustriesWithSkills } from "../../../hooks/useIndustriesWithSkills";
import type {
  MentorApplicationFormState,
  WorkExperienceValues,
} from "../../../types/mentorApplication";
import { getCurrentMonth } from "../../../utils/date";
import {
  getStep1Errors,
  type FormErrors,
  type Step,
} from "../mentorApplicationValidation";

export type MentorApplicationFields = ReturnType<
  typeof useMentorApplicationFields
>;

const createWorkExperience = (id: string): WorkExperienceValues => ({
  id,
  company: "",
  position: "",
  startDate: "",
  endDate: "",
  isCurrentJob: false,
  experience: "",
});

const getNextExperienceId = (
  workExperiences: WorkExperienceValues[],
): number =>
  workExperiences.length > 0
    ? Math.max(
        ...workExperiences.map(
          (item) => Number(item.id.replace(/\D/g, "")) || 0,
        ),
      ) + 1
    : 1;

export const useMentorApplicationFields = (
  draft: MentorApplicationFormState | null,
) => {
  const { user } = useAuth();
  const accountBirthDate =
    typeof user?.date_of_birth === "string" ? user.date_of_birth : "";
  const isBirthDateLocked = Boolean(accountBirthDate);
  const initialWorkExperiences = draft?.workExperiences ?? [];
  const [step, setStep] = useState<Step>(1);
  const [industry, setIndustry] = useState(draft?.industry ?? "");
  const [birthDate, setBirthDate] = useState(
    accountBirthDate || draft?.birthDate || "",
  );
  const [skills, setSkills] = useState<string[]>(() => [
    ...(draft?.skills ?? []),
  ]);
  const [skillQuery, setSkillQuery] = useState("");
  const [generalExperience, setGeneralExperience] = useState(
    draft?.generalExperience ?? "",
  );
  const [workExperiences, setWorkExperiences] = useState<
    WorkExperienceValues[]
  >(() => initialWorkExperiences.map((item) => ({ ...item })));
  const [isWorkExperienceOpen, setIsWorkExperienceOpen] = useState(
    () => initialWorkExperiences.length > 0,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const experienceIdRef = useRef(getNextExperienceId(initialWorkExperiences));

  const { data: industriesWithSkills = [], isLoading: isDictionariesLoading } =
    useIndustriesWithSkills();
  const selectedIndustry = industriesWithSkills.find(
    (item) => item.industry.toLowerCase() === industry.trim().toLowerCase(),
  );
  const availableSkills =
    selectedIndustry?.skills.map((skill) => skill.name) ?? [];
  const currentMonth = getCurrentMonth();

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

  const resetForm = (formState: MentorApplicationFormState) => {
    setIndustry(formState.industry);
    setBirthDate(accountBirthDate || formState.birthDate || "");
    setSkills(formState.skills);
    setGeneralExperience(formState.generalExperience ?? "");
    setWorkExperiences(formState.workExperiences);
    setIsWorkExperienceOpen(formState.workExperiences.length > 0);
    setErrors({});
    experienceIdRef.current = getNextExperienceId(formState.workExperiences);
  };

  return {
    step,
    industry,
    birthDate,
    accountBirthDate,
    isBirthDateLocked,
    skills,
    skillQuery,
    generalExperience,
    workExperiences,
    isWorkExperienceOpen,
    errors,
    currentMonth,
    selectedIndustry,
    availableSkills,
    industriesWithSkills,
    isDictionariesLoading,
    setStep,
    handleStepChange: setStep,
    setSkills,
    setSkillQuery,
    setGeneralExperience,
    setErrors,
    clearError,
    handleNext,
    handleBack,
    handleIndustryUpdate,
    handleBirthDateChange,
    handleAddWorkExperience,
    handleToggleWorkExperience,
    handleRemoveWorkExperience,
    updateWorkExperience,
    resetForm,
  };
};
