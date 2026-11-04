import { StepItem } from "../../../components/StepItem/StepItem";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/TextElem/Title/TitleElem";
import { PROCESS_STEPS } from "../../../data/ProcessData";

import "./Process.scss";

export const Process = () => {
  return (
    <section className="process">
      <div className="container">
        <div className="process__head">
          <TitleElem level={2} className="process__title">
            Р”РІР° СЃРїРѕСЃРѕР±Р° РЅР°Р№С‚Рё СЌРєСЃРїРµСЂС‚Р°. <br />
            РћРґРёРЅ РїРѕРЅСЏС‚РЅС‹Р№ РїСЂРѕС†РµСЃСЃ.
          </TitleElem>
          <DescriptionElem className="process__lead">
            Р’С‹Р±РµСЂРёС‚Рµ Рё РЅР°РїРёС€РёС‚Рµ СЌРєСЃРїРµСЂС‚Сѓ
            РЅР°РїСЂСЏРјСѓСЋ РёР»Рё РѕСЃС‚Р°РІСЊС‚Рµ Р·Р°СЏРІРєСѓ Рё
            РїРѕР»СѓС‡РёС‚Рµ РѕС‚РєР»РёРєРё. РЈСЃР»РѕРІРёСЏ РІ РѕР±РѕРёС…
            СЃР»СѓС‡Р°СЏС… РѕР±СЃСѓРґРёС‚Рµ РІ С‡Р°С‚Рµ.
          </DescriptionElem>
        </div>

        <ol className="process__list">
          {PROCESS_STEPS.map((step) => (
            <StepItem key={step.number} variant="process" {...step} />
          ))}
        </ol>
      </div>
    </section>
  );
};
