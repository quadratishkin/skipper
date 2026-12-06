import type { PublicProfileService } from "../../../api/profile";
import { ServiceCard } from "../../../components/domain/ServiceCard/ServiceCard";
import { ContentBlock } from "../../../components/ui/ContentBlock/ContentBlock";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";

type ProfileOverviewServicesProps = {
  services: PublicProfileService[];
};

export const ProfileOverviewServices = ({
  services,
}: ProfileOverviewServicesProps) => {
  if (services.length === 0) return null;

  return (
    <ContentBlock ariaLabel="Услуги">
      <TitleElem level={2} className="profile-block__title">
        Услуги
      </TitleElem>

      <div className="profile-services">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </ContentBlock>
  );
};
