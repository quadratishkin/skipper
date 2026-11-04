import { FindExpertCard } from "./FindExpertCard";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/TextElem/Title/TitleElem";
import { ROUTES } from "../../../constants/routes";
import "./FindExpert.scss";

export const FindExpert = () => {
  return (
    <section className="find-expert">
      <div className="container">
        <TitleElem level={1} className="find-expert__title">
          РќР°Р№РґРёС‚Рµ СЌРєСЃРїРµСЂС‚Р° РїРѕРґ СЃРІРѕСЋ Р·Р°РґР°С‡Сѓ
        </TitleElem>

        <DescriptionElem className="find-expert__subtitle">
          Р”РІР° СЃРїРѕСЃРѕР±Р° вЂ” РІС‹Р±РµСЂРёС‚Рµ, РєР°РєРѕР№ СѓРґРѕР±РЅРµРµ.
        </DescriptionElem>

        <div className="find-expert__grid">
          <FindExpertCard
            title="РћРїРёС€РёС‚Рµ Р·Р°РґР°С‡Сѓ"
            text="Р­РєСЃРїРµСЂС‚С‹ СЃР°РјРё РїСЂРµРґР»РѕР¶Р°С‚ РїРѕРјРѕС‰СЊ. Р’С‹ РІС‹Р±РµСЂРµС‚Рµ, СЃ РєРµРј СЂР°Р±РѕС‚Р°С‚СЊ."
            buttonText="РЎРѕСЃС‚Р°РІРёС‚СЊ Р·Р°СЏРІРєСѓ"
            to={ROUTES.createRequest}
          />

          <FindExpertCard
            title="РќР°Р№РґРёС‚Рµ СЌРєСЃРїРµСЂС‚Р°"
            text="РР·СѓС‡РёС‚Рµ РїСЂРѕС„РёР»Рё, РѕРїС‹С‚ Рё РѕС‚Р·С‹РІС‹. РќР°РїРёС€РёС‚Рµ РЅР°РїСЂСЏРјСѓСЋ С‚РѕРјСѓ, РєС‚Рѕ РїРѕРґС…РѕРґРёС‚."
            buttonText="РџРµСЂРµР№С‚Рё РІ РєР°С‚Р°Р»РѕРі"
            to={ROUTES.catalog}
            accent
            recommended
          />
        </div>
      </div>
    </section>
  );
};
