import { PROCESS_STEPS } from "../../data/ProcessData";
import { StepItem } from "../StepItem/StepItem";
import { DescriptionElem } from "../TextElem/Description/DescriptionElem";
import { TitleElem } from "../TextElem/Title/TitleElem";

import "./Process.scss";

export const Process = () => {
  return (
    <section className="process">
      <div className="container">
        <div className="process__head">
          <TitleElem level={2} className="process__title">
            Два способа найти эксперта. <br />
            Один понятный процесс.
          </TitleElem>
          <DescriptionElem className="process__lead">
            Выберите и напишите эксперту напрямую или оставьте заявку и получите
            отклики. Условия в обоих случаях обсудите в чате.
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
