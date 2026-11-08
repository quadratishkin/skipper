import { useState } from "react";
import { toast } from "sonner";

import type { PublicProfileService } from "../../../api/profile";
import { MainActiveButton } from "../../../components/FormButtons";
import { ServiceCard } from "../../../components/ServiceCard/ServiceCard";
import { DescriptionElem } from "../../../components/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/TextElem/Title/TitleElem";
import { PROFILE_SERVICES_MOCK } from "../../../data/ProfileServicesData";
import "./ServicesTab.scss";

export const ServicesTab = () => {
  const [services, setServices] = useState<PublicProfileService[]>(() =>
    PROFILE_SERVICES_MOCK.filter((service) => service.is_active !== false),
  );

  const handleEdit = (service: PublicProfileService) => {
    toast.info(`Редактирование услуги «${service.title}» появится позже`);
  };

  const handleDelete = (service: PublicProfileService) => {
    if (!window.confirm(`Удалить услугу «${service.title}»?`)) return;

    setServices((prev) => prev.filter((item) => item.id !== service.id));
    toast.success("Услуга удалена");
  };

  return (
    <div className="profile-services-page">
      <div className="profile-page-head profile-page-head--with-action">
        <TitleElem level={2} className="profile-page-head__title">
          Услуги
        </TitleElem>

        <MainActiveButton
          onClick={() => toast.info("Создание услуг появится позже")}
        >
          Добавить услугу
        </MainActiveButton>
      </div>

      {services.length === 0 ? (
        <section className="profile-block profile-services-page__empty">
          <TitleElem level={2} className="profile-block__title">
            Услуг пока нет
          </TitleElem>

          <DescriptionElem className="profile-services-page__empty-text">
            Добавьте первую услугу, чтобы клиенты могли найти вас в каталоге.
          </DescriptionElem>
        </section>
      ) : (
        <div className="profile-services-page__list">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};
