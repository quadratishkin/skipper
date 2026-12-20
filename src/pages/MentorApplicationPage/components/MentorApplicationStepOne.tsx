import { IndustrySelect } from "../../../components/domain/IndustrySelect/IndustrySelect";
import { CalendarInput } from "../../../components/ui/CalendarInput/CalendarInput";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { MENTOR_APPLICATION_MIN_AGE } from "../../../constants/values";
import { getMaxBirthDate } from "../../../utils/date";
import type { MentorApplicationForm } from "../useMentorApplicationForm";

type StepOneProps = {
  form: MentorApplicationForm;
};

export const MentorApplicationStepOne = ({ form }: StepOneProps) => (
  <div className="mentor-application__step">
    {form.applicationStatus === "rejected" && (
      <div className="mentor-application__rejection">
        <h2 className="mentor-application__rejection-title">Что неверно</h2>
        <p className="mentor-application__rejection-text">
          {form.adminComment || "Администратор не оставил комментарий."}
        </p>
      </div>
    )}

    <div className="mentor-application__field">
      <label className="mentor-application__label" htmlFor="mentor-industry">
        Выберите отрасль
      </label>

      <IndustrySelect
        id="mentor-industry"
        value={form.industry}
        options={form.industriesWithSkills.map((item) => item.industry)}
        onChange={form.handleIndustryUpdate}
      />

      {form.errors.industry && (
        <span className="mentor-application__error">
          {form.errors.industry}
        </span>
      )}
    </div>

    <div className="mentor-application__field">
      <label className="mentor-application__label" htmlFor="mentor-birth-date">
        Укажите дату рождения
      </label>

      <CalendarInput
        id="mentor-birth-date"
        mode="date"
        className="mentor-application__input"
        value={form.birthDate}
        onChange={form.handleBirthDateChange}
        ariaLabel="Дата рождения"
        min="1900-01-01"
        max={getMaxBirthDate(MENTOR_APPLICATION_MIN_AGE)}
        disabled={form.isBirthDateLocked}
        showDropdowns
        placeholder="дд.мм.гггг"
      />

      {form.isBirthDateLocked && (
        <DescriptionElem className="mentor-application__hint">
          Дата рождения берётся из аккаунта
        </DescriptionElem>
      )}

      {form.errors.birthDate && (
        <span className="mentor-application__error">
          {form.errors.birthDate}
        </span>
      )}
    </div>
  </div>
);
