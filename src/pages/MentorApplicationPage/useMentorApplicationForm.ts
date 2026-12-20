import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import { useMentorApplicationAttachments } from "./hooks/useMentorApplicationAttachments";
import { useMentorApplicationFields } from "./hooks/useMentorApplicationFields";
import { useMentorApplicationSubmit } from "./hooks/useMentorApplicationSubmit";
import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  getMentorApplication,
  type MentorApplicationStatus,
} from "../../api/mentorApplications";
import { ROUTES } from "../../constants/routes";
import { useAsyncData } from "../../hooks/useAsyncData";
import type { MentorApplicationFormState } from "../../types/mentorApplication";
import { toMentorApplicationFormState } from "../../utils/mentorApplication";

export type MentorApplicationForm = ReturnType<typeof useMentorApplicationForm>;

export const useMentorApplicationForm = () => {
  const { applicationId } = useParams<{ applicationId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const draft = location.state as MentorApplicationFormState | null;
  const isEditMode = Boolean(applicationId);
  const applicationIdNumber = Number(applicationId);
  const isValidApplicationId =
    Number.isInteger(applicationIdNumber) && applicationIdNumber > 0;
  const [applicationStatus, setApplicationStatus] =
    useState<MentorApplicationStatus | null>(null);
  const [adminComment, setAdminComment] = useState("");

  const fields = useMentorApplicationFields(draft);
  const attachments = useMentorApplicationAttachments({
    applicationIdNumber,
    isValidApplicationId,
  });

  const { isLoading: isApplicationLoading } = useAsyncData(
    () => getMentorApplication(applicationIdNumber),
    {
      enabled: isEditMode && isValidApplicationId,
      requestKey: applicationIdNumber,
      errorMessage: "Не удалось загрузить заявку",
      onSuccess: (application) => {
        if (
          application.status !== "new" &&
          application.status !== "rejected" &&
          application.status !== "pending"
        ) {
          toast.error("В текущем статусе редактирование запрещено");
          navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
          return;
        }

        setApplicationStatus(application.status);
        setAdminComment(application.comment ?? "");
        attachments.resetAttachments(application.attachments);
        fields.resetForm(toMentorApplicationFormState(application));
      },
      onError: (error) => {
        toast.error(getApiErrorMessage(error, "Не удалось загрузить заявку"));
      },
    },
  );

  useEffect(() => {
    if (isEditMode && !isValidApplicationId) {
      toast.error("Некорректный ID заявки");
    }
  }, [isEditMode, isValidApplicationId]);

  const isAttachmentsOnly = isEditMode && applicationStatus === "pending";
  const { isSubmitting, submit } = useMentorApplicationSubmit({
    fields,
    attachments,
    isEditMode,
    isValidApplicationId,
    applicationIdNumber,
    applicationStatus,
    onSaved: () =>
      navigate(ROUTES.profile, { state: { profileTab: "mentorship" } }),
  });

  const handleSaveAttachments = async () => {
    const isSaved = await attachments.saveAttachments();

    if (isSaved) {
      navigate(ROUTES.profile, { state: { profileTab: "mentorship" } });
    }
  };

  const handleSubmit = async () => {
    if (isAttachmentsOnly) {
      await handleSaveAttachments();
      return;
    }

    await submit();
  };

  return {
    ...fields,
    ...attachments,
    applicationStatus,
    adminComment,
    isApplicationLoading: isApplicationLoading || fields.isDictionariesLoading,
    isAttachmentsOnly,
    isEditMode,
    isSubmitting: isSubmitting || attachments.isSavingAttachments,
    handleSaveAttachments,
    handleSubmit,
  };
};
