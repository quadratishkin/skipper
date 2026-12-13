import { CalendarInput } from "../../ui/CalendarInput/CalendarInput";
import "./WorkPeriodFields.scss";

type WorkPeriodPatch = {
  startDate?: string;
  endDate?: string;
  isCurrentJob?: boolean;
};

type WorkPeriodFieldsProps = {
  idPrefix: string;
  startDate: string;
  endDate: string;
  isCurrentJob: boolean;
  currentMonth: string;
  onChange: (patch: WorkPeriodPatch) => void;
  errors?: {
    startDate?: string;
    endDate?: string;
  };
  ariaLabelPrefix?: string;
  label?: string;
};

export const WorkPeriodFields = ({
  idPrefix,
  startDate,
  endDate,
  isCurrentJob,
  currentMonth,
  onChange,
  errors,
  ariaLabelPrefix,
  label = "Укажите период",
}: WorkPeriodFieldsProps) => {
  const ariaPrefix = ariaLabelPrefix ? `${ariaLabelPrefix}: ` : "";

  return (
    <div className="work-period">
      <span className="work-period__label">{label}</span>

      <div className="work-period__fields">
        <label className="work-period__field" htmlFor={`${idPrefix}-start`}>
          <span className="work-period__field-label">Начало работы</span>
          <CalendarInput
            id={`${idPrefix}-start`}
            mode="month"
            className="work-period__input"
            value={startDate}
            min="1900-01"
            max={currentMonth}
            onChange={(value) => onChange({ startDate: value })}
            ariaLabel={`${ariaPrefix}Начало работы`}
            placeholder="мм.гггг"
          />
        </label>

        <label className="work-period__field" htmlFor={`${idPrefix}-end`}>
          <span className="work-period__field-label">Конец работы</span>
          <CalendarInput
            id={`${idPrefix}-end`}
            mode="month"
            className="work-period__input"
            value={endDate}
            min={startDate || "1900-01"}
            max={currentMonth}
            disabled={isCurrentJob}
            onChange={(value) => onChange({ endDate: value })}
            ariaLabel={`${ariaPrefix}Конец работы`}
            placeholder="мм.гггг"
          />
        </label>
      </div>

      <label className="work-period__checkbox">
        <input
          type="checkbox"
          checked={isCurrentJob}
          onChange={(event) =>
            onChange({ isCurrentJob: event.target.checked, endDate: "" })
          }
        />
        Работаю сейчас
      </label>

      {(errors?.startDate || errors?.endDate) && (
        <span className="work-period__error">
          {errors.startDate ?? errors.endDate}
        </span>
      )}
    </div>
  );
};
