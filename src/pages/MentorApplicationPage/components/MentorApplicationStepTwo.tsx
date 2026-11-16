import { SkillSelect } from "../../../components/domain/SkillSelect/SkillSelect";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import type { MentorApplicationForm } from "../useMentorApplicationForm";

type StepTwoProps = {
  form: MentorApplicationForm;
};

export const MentorApplicationStepTwo = ({ form }: StepTwoProps) => (
  <div className="mentor-application__step">
    <div className="mentor-application__field">
      <label className="mentor-application__label" htmlFor="mentor-skill">
        Выберите навыки, относящиеся к профессии, которыми вы владеете
      </label>

      {form.selectedIndustry ? (
        <>
          <SkillSelect
            id="mentor-skill"
            query={form.skillQuery}
            options={form.availableSkills}
            selected={form.skills}
            onQueryChange={form.setSkillQuery}
            onSelectedChange={(nextSkills) => {
              form.setSkills(nextSkills);
              form.clearError("skills");
            }}
          />

          {form.availableSkills.length === 0 && (
            <DescriptionElem className="mentor-application__hint">
              Для этой отрасли пока нет доступных навыков.
            </DescriptionElem>
          )}
        </>
      ) : (
        <DescriptionElem className="mentor-application__hint">
          Сначала выберите отрасль на первом шаге.
        </DescriptionElem>
      )}

      {form.errors.skills && (
        <span className="mentor-application__error">{form.errors.skills}</span>
      )}
    </div>
  </div>
);
