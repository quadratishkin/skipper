import { useState } from "react";
import { CgMathMinus, CgMathPlus } from "react-icons/cg";
import { useParams } from "react-router";

import { CLICK_DELAY } from "./consts";
import type { ActiveSkillState, SkillStatesMap } from "./types";
import {
  getOppositeState,
  getSkillModifier,
  removeSkill,
  setSkillState,
  switchSkillState,
} from "./utils";
import { TextArea } from "../../components/ui/TextArea/TextArea";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { REQUESTS_DATA } from "../../data/RequestsData";
import "./RequestPage.scss";

export const RequestPage = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const [skillStates, setSkillStates] = useState<SkillStatesMap>({});

  const request = REQUESTS_DATA.find((r) => r.id === requestId);

  const handleSkillClick = (skill: string, targetState: ActiveSkillState) => {
    const opposite = getOppositeState(targetState);
    const current = skillStates[skill];

    if (current === opposite) {
      setTimeout(() => {
        setSkillStates((prev) =>
          switchSkillState(prev, skill, opposite, targetState),
        );
      }, CLICK_DELAY);
    } else {
      setSkillStates((prev) => setSkillState(prev, skill, targetState));
    }
  };

  const handleSkillDoubleClick = (skill: string) => {
    setSkillStates((prev) => removeSkill(prev, skill));
  };

  if (!request) {
    return (
      <div className="container">
        <TitleElem level={1} className="request-page__title">
          Заявка не найдена
        </TitleElem>
      </div>
    );
  }

  const skills = request.skills ?? [];

  return (
    <section className="request-page">
      <div className="container">
        <div className="request-page__wrapper">
          <TitleElem level={1} className="request-page__title">
            Заявка
          </TitleElem>

          <div className="request-body">
            <TitleElem level={2}>{request.industry}</TitleElem>

            <div className="request-body__skills-list">
              {skills.map((skill) => (
                <div
                  key={skill}
                  className={`request-body__skill ${getSkillModifier(skillStates[skill] ?? null)}`}
                >
                  <DescriptionElem className="request-body__skill-name">
                    {skill}
                  </DescriptionElem>

                  <div className="request-body__btns">
                    <button
                      className="request-body__btn"
                      onClick={() => handleSkillClick(skill, "plus")}
                      onDoubleClick={() => handleSkillDoubleClick(skill)}
                    >
                      <CgMathPlus size={22} />
                    </button>

                    <button
                      className="request-body__btn"
                      onClick={() => handleSkillClick(skill, "minus")}
                      onDoubleClick={() => handleSkillDoubleClick(skill)}
                    >
                      <CgMathMinus size={22} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {request.work && request.work.length > 0 && (
              <>
                <TitleElem level={3}>Опыт работы</TitleElem>
                <div className="request-body__work-experience">
                  {request.work.map((job, index) => (
                    <div key={index} className="request-body__work-item">
                      <TitleElem level={3} className="request-body__title">
                        {job.placeWork}
                      </TitleElem>
                      <div className="request-body__work-item-header">
                        <DescriptionElem className="request-body__worker">
                          {job.worker}
                        </DescriptionElem>
                        <DescriptionElem className="request-body__period">
                          {job.startAt} — {job.endAt}
                        </DescriptionElem>
                      </div>
                      <DescriptionElem>{job.description}</DescriptionElem>
                    </div>
                  ))}
                </div>
              </>
            )}

            <TitleElem level={3}>Укажите замечания</TitleElem>
            <TextArea
              className="request-body__comment"
              placeholder="Введите комментарий..."
            />

            <div className="request-page__actions">
              <button>Принять</button>
              <button>Отклонить</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
