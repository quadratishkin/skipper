import { useState, type SubmitEvent } from "react";
import { RiCloseLine } from "react-icons/ri";

import type {
  ReportDecisionAction,
  ReportDecisionField,
  ReportDecisionInput,
  ReportTargetType,
} from "../../../api/reports";
import {
  ExtraButton,
  MainActiveButton,
} from "../../../components/ui/FormButtons";
import { Modal } from "../../../components/ui/Modal/Modal";
import { TextArea } from "../../../components/ui/TextArea/TextArea";
import { REPORT_DECISION_COMMENT_MAX_LENGTH } from "../../../constants/values";
import "./ReportDecisionModal.scss";

type DecisionOption = {
  value: ReportDecisionAction;
  label: string;
  description: string;
};

const DECISION_OPTIONS: Record<ReportTargetType, DecisionOption[]> = {
  profile: [
    {
      value: "dismiss",
      label: "Отклонить обращение",
      description: "Нарушение не подтверждено.",
    },
    {
      value: "hide_profile",
      label: "Скрыть профиль",
      description: "Профиль станет недоступен пользователям.",
    },
    {
      value: "reset_profile_fields",
      label: "Сбросить поля профиля",
      description: "Очистить выбранные поля профиля.",
    },
  ],
  review: [
    {
      value: "dismiss",
      label: "Отклонить обращение",
      description: "Нарушение не подтверждено.",
    },
    {
      value: "hide_review",
      label: "Скрыть отзыв",
      description:
        "Отзыв пропадёт из профиля и не будет учитываться в рейтинге.",
    },
  ],
  article: [
    {
      value: "dismiss",
      label: "Отклонить обращение",
      description: "Нарушение не подтверждено.",
    },
    {
      value: "hide_article",
      label: "Скрыть статью",
      description: "Статья станет недоступна пользователям.",
    },
    {
      value: "request_article_edit",
      label: "Запросить правки статьи",
      description:
        "Автор получит замечания и сможет отправить статью на проверку.",
    },
  ],
  consultation: [
    {
      value: "dismiss",
      label: "Отклонить обращение",
      description: "Нарушение не подтверждено.",
    },
    {
      value: "request_refund",
      label: "Запросить возврат",
      description: "Зафиксировать требование возврата по консультации.",
    },
  ],
};

const FIELD_OPTIONS: Array<{
  value: ReportDecisionField;
  label: string;
}> = [
  { value: "name", label: "Имя" },
  { value: "avatar", label: "Аватар" },
  { value: "description", label: "Описание" },
];

type ReportDecisionModalProps = {
  targetType: ReportTargetType;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (decision: ReportDecisionInput) => void;
};

export const ReportDecisionModal = ({
  targetType,
  isSubmitting,
  onClose,
  onSubmit,
}: ReportDecisionModalProps) => {
  const options = DECISION_OPTIONS[targetType];
  const [action, setAction] = useState<ReportDecisionAction>(
    options[0]?.value ?? "dismiss",
  );
  const [comment, setComment] = useState("");
  const [fields, setFields] = useState<ReportDecisionField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const isResetFields = action === "reset_profile_fields";

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedComment = comment.trim();

    if (!normalizedComment && action !== "dismiss") {
      setError("Укажите комментарий к решению");
      return;
    }

    if (isResetFields && fields.length === 0) {
      setError("Выберите хотя бы одно поле профиля");
      return;
    }

    onSubmit({
      action,
      comment: normalizedComment || "Нарушение не подтверждено.",
      ...(isResetFields ? { fields } : {}),
    });
  };

  const toggleField = (field: ReportDecisionField) => {
    setFields((current) =>
      current.includes(field)
        ? current.filter((item) => item !== field)
        : [...current, field],
    );

    if (error) setError(null);
  };

  return (
    <Modal
      onClose={onClose}
      rootClassName="report-decision-modal"
      overlayClassName="report-decision-modal__overlay"
      dialogClassName="report-decision-modal__dialog"
      labelledBy="report-decision-modal-title"
      overlayLabel="Закрыть окно решения"
      canClose={!isSubmitting}
    >
      <div className="report-decision-modal__head">
        <h2
          className="report-decision-modal__title"
          id="report-decision-modal-title"
        >
          Принять решение
        </h2>

        <button
          type="button"
          className="report-decision-modal__close"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          <RiCloseLine size={22} aria-hidden="true" />
        </button>
      </div>

      <form className="report-decision-modal__form" onSubmit={handleSubmit}>
        <fieldset className="report-decision-modal__options">
          <legend className="report-decision-modal__label">Решение</legend>

          {options.map((option) => (
            <label
              className={`report-decision-modal__option${
                action === option.value
                  ? " report-decision-modal__option--selected"
                  : ""
              }`}
              key={option.value}
            >
              <input
                type="radio"
                name="report-decision"
                value={option.value}
                checked={action === option.value}
                onChange={() => {
                  setAction(option.value);
                  if (error) setError(null);
                }}
                disabled={isSubmitting}
              />

              <span className="report-decision-modal__option-text">
                <span className="report-decision-modal__option-label">
                  {option.label}
                </span>
                <span className="report-decision-modal__option-hint">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        {isResetFields && (
          <fieldset className="report-decision-modal__fields">
            <legend className="report-decision-modal__label">
              Какие поля сбросить
            </legend>

            {FIELD_OPTIONS.map((field) => (
              <label className="report-decision-modal__field" key={field.value}>
                <input
                  type="checkbox"
                  checked={fields.includes(field.value)}
                  onChange={() => toggleField(field.value)}
                  disabled={isSubmitting}
                />
                {field.label}
              </label>
            ))}
          </fieldset>
        )}

        <label
          className="report-decision-modal__label"
          htmlFor="report-decision-comment"
        >
          Комментарий к решению
          {action !== "dismiss" && (
            <span className="report-decision-modal__required"> *</span>
          )}
        </label>

        <TextArea
          id="report-decision-comment"
          className="report-decision-modal__textarea"
          value={comment}
          onChange={(value) => {
            setComment(value);
            if (error) setError(null);
          }}
          ariaLabel="Комментарий к решению"
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? "report-decision-error" : undefined}
          maxLength={REPORT_DECISION_COMMENT_MAX_LENGTH}
          placeholder={
            action === "dismiss"
              ? "Можно оставить пустым — будет «Нарушение не подтверждено»"
              : "Опишите, почему принято такое решение"
          }
        />

        {error && (
          <span
            className="report-decision-modal__error"
            id="report-decision-error"
            role="alert"
          >
            {error}
          </span>
        )}

        <p className="report-decision-modal__note">
          После закрытия обращения решение изменить нельзя.
        </p>

        <div className="report-decision-modal__actions">
          <ExtraButton onClick={onClose} disabled={isSubmitting}>
            Отмена
          </ExtraButton>

          <MainActiveButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Закрываем..." : "Закрыть обращение"}
          </MainActiveButton>
        </div>
      </form>
    </Modal>
  );
};
