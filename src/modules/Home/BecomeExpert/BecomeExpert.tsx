import { useNavigate } from "react-router";

import { StepItem } from "../../../components/StepItem/StepItem";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../../constants/routes";
import { BECOME_EXPERT_STEPS } from "../../../data/BecomeExpertData";
import { useAuth } from "../../../hooks/useAuth";
import "./BecomeExpert.scss";

export const BecomeExpert = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  const handleBecomeExpert = () => {
    if (isLoading) return;

    navigate(isAuthenticated ? ROUTES.mentorApplication : ROUTES.auth);
  };

  return (
    <section className="become-expert">
      <div className="container">
        <div className="become-expert__wrapper">
          <div className="become-expert__content">
            <TitleElem level={2} className="become-expert__title">
              РўРѕ, С‡С‚Рѕ РІС‹ Р·РЅР°РµС‚Рµ, РєРѕРјСѓ-С‚Рѕ РЅСѓР¶РЅРѕ
              РїСЂСЏРјРѕ СЃРµР№С‡Р°СЃ.
            </TitleElem>
            <DescriptionElem className="become-expert__lead">
              Р—Р°СЂР°Р±Р°С‚С‹РІР°Р№С‚Рµ РЅР° РєРѕРЅСЃСѓР»СЊС‚Р°С†РёСЏС…,
              РґРµР»РёС‚РµСЃСЊ РїСЂРѕС„РµСЃСЃРёРѕРЅР°Р»СЊРЅС‹Рј РѕРїС‹С‚РѕРј Рё
              РїРѕРјРѕРіР°Р№С‚Рµ СЂРµС€Р°С‚СЊ Р·Р°РґР°С‡Рё.
            </DescriptionElem>
            <button
              type="button"
              className="become-expert__btn"
              onClick={handleBecomeExpert}
            >
              РЎС‚Р°С‚СЊ СЌРєСЃРїРµСЂС‚РѕРј
            </button>
          </div>

          <div className="become-expert__card">
            <TitleElem level={3} className="become-expert__card-title">
              РљР°Рє СЃС‚Р°С‚СЊ СЌРєСЃРїРµСЂС‚РѕРј
            </TitleElem>

            <ol className="become-expert__list">
              {BECOME_EXPERT_STEPS.map((step) => (
                <StepItem key={step.number} variant="become-expert" {...step} />
              ))}
            </ol>

            <DescriptionElem className="become-expert__note">
              Р Р°Р±РѕС‚Р°РµС‚Рµ РІ РЅРµСЃРєРѕР»СЊРєРёС… СЃС„РµСЂР°С…? Р”Р»СЏ
              РєР°Р¶РґРѕР№ РјРѕР¶РЅРѕ РїРѕРґР°С‚СЊ РѕС‚РґРµР»СЊРЅСѓСЋ
              Р·Р°СЏРІРєСѓ.
            </DescriptionElem>
          </div>
        </div>
      </div>
    </section>
  );
};
