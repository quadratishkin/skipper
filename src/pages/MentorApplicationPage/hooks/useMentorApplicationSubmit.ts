import { useRef, useState } from "react";
import { toast } from "sonner";

import { trackGoal } from "../../../analytics/metrika";
import { getApiErrorMessage } from "../../../api/apiErrorMessage";
import {
  createMentorApplication,
  updateMentorApplication,
  type MentorApplicationStatus,
  type UpdateMentorApplicationPayload,
} from "../../../api/mentorApplications";
import {
  getStep1Errors,
  getStep2Errors,
  getStep3Errors,
} from "../mentorApplicationValidation";
import type { MentorApplicationAttachments } from "./useMentorApplicationAttachments";
import type { MentorApplicationFields } from "./useMentorApplicationFields";

type UseMentorApplicationSubmitArgs = {
  fields: MentorApplicationFields;
  attachments: MentorApplicationAttachments;
  isEditMode: boolean;
  isValidApplicationId: boolean;
  applicationIdNumber: number;
  applicationStatus: MentorApplicationStatus | null;
  onSaved: () => void;
};

export const useMentorApplicationSubmit = ({
  fields,
  attachments,
  isEditMode,
  isValidApplicationId,
  applicationIdNumber,
  applicationStatus,
  onSaved,
}: UseMentorApplicationSubmitArgs) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitInFlightRef = useRef(false);

  const submit = async () => {
    if (submitInFlightRef.current) return;

    if (isEditMode && !isValidApplicationId) {
      toast.error("Некорректный ID заявки");
      return;
    }

    const {
      industry,
      birthDate,
      accountBirthDate,
      skills,
      generalExperience,
      isWorkExperienceOpen,
      workExperiences,
      industriesWithSkills,
      setErrors,
      setStep,
    } = fields;
    const dateOfBirth = accountBirthDate || birthDate;

    const step1Errors = getStep1Errors(
      industry,
      dateOfBirth,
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
      industry_id: currentIndustry.id,
      skill_ids: skillIds,
      date_of_birth: dateOfBirth,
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
      date_of_birth: dateOfBirth,
      applicant_comment: generalExperience.trim(),
    };

    submitInFlightRef.current = true;
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        if (applicationStatus === "rejected") {
          await createMentorApplication(createPayload, attachments.newFiles);
          trackGoal("mentor_application_submitted");
          toast.success("Новая заявка отправлена");
        } else {
          await updateMentorApplication(applicationIdNumber, details);
          await attachments.applyChanges();
          toast.success("Изменения сохранены");
        }
      } else {
        await createMentorApplication(createPayload, attachments.newFiles);
        trackGoal("mentor_application_submitted");
        toast.success("Заявка отправлена");
      }

      onSaved();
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

  return { isSubmitting, submit };
};
