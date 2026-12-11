import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ServiceForm } from "./ServiceForm/ServiceForm";
import type { PublicProfileService } from "../../../api/profile";
import {
  deleteMyService,
  getMyServiceDeleteErrorMessage,
  getMyServices,
  getMyServicesErrorMessage,
} from "../../../api/services";
import { ServiceCard } from "../../../components/domain/ServiceCard/ServiceCard";
import { ConfirmModal } from "../../../components/ui/ConfirmModal/ConfirmModal";
import { ContentBlock } from "../../../components/ui/ContentBlock/ContentBlock";
import { MainActiveButton } from "../../../components/ui/FormButtons";
import { Loader } from "../../../components/ui/Loader/Loader";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import "./ServicesTab.scss";

export const ServicesTab = () => {
  const [services, setServices] = useState<PublicProfileService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingService, setEditingService] =
    useState<PublicProfileService | null>(null);
  const [serviceToDelete, setServiceToDelete] =
    useState<PublicProfileService | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const loadServices = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const items = await getMyServices();

        if (!isCancelled) setServices(items);
      } catch (loadError) {
        if (!isCancelled) setError(getMyServicesErrorMessage(loadError));
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadServices();

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  const openCreateForm = () => {
    setEditingService(null);
    setIsFormOpen(true);
  };

  const openEditForm = (service: PublicProfileService) => {
    setEditingService(service);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingService(null);
  };

  const handleSaved = (savedService: PublicProfileService) => {
    setServices((prev) => {
      const exists = prev.some((service) => service.id === savedService.id);

      return exists
        ? prev.map((service) =>
            service.id === savedService.id ? savedService : service,
          )
        : [...prev, savedService];
    });
    closeForm();
  };

  const handleDelete = (service: PublicProfileService) => {
    setServiceToDelete(service);
  };

  const handleConfirmDelete = async () => {
    if (!serviceToDelete || isDeleting) return;

    setIsDeleting(true);

    try {
      await deleteMyService(serviceToDelete.id);
      setServices((prev) =>
        prev.filter((item) => item.id !== serviceToDelete.id),
      );
      toast.success("Услуга удалена");
      setServiceToDelete(null);
    } catch (deleteError) {
      toast.error(getMyServiceDeleteErrorMessage(deleteError));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="profile-services-page">
      <div className="profile-page-head profile-page-head--with-action">
        <TitleElem level={2} className="profile-page-head__title">
          Услуги
        </TitleElem>

        <MainActiveButton onClick={openCreateForm}>
          Добавить услугу
        </MainActiveButton>
      </div>

      {isFormOpen ? (
        <ServiceForm
          service={editingService ?? undefined}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      ) : (
        <>
          {isLoading && (
            <ContentBlock className="profile-services-page__state">
              <Loader label="Загружаем услуги…" variant="inline" />
            </ContentBlock>
          )}

          {!isLoading && error && (
            <ContentBlock className="profile-services-page__state" role="alert">
              <DescriptionElem className="profile-services-page__state-text">
                {error}
              </DescriptionElem>
              <MainActiveButton onClick={handleRetry}>
                Повторить
              </MainActiveButton>
            </ContentBlock>
          )}

          {!isLoading && !error && services.length === 0 && (
            <ContentBlock className="profile-services-page__empty">
              <TitleElem level={2} className="profile-block__title">
                Услуг пока нет
              </TitleElem>

              <DescriptionElem className="profile-services-page__empty-text">
                Добавьте первую услугу, чтобы клиенты могли записаться к вам на
                консультацию.
              </DescriptionElem>
            </ContentBlock>
          )}

          {!isLoading && !error && services.length > 0 && (
            <div className="profile-services-page__list">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      {serviceToDelete && (
        <ConfirmModal
          title="Удалить услугу?"
          description={`Услуга «${serviceToDelete.title}» будет удалена без возможности восстановления.`}
          confirmLabel="Удалить"
          pendingLabel="Удаление..."
          tone="danger"
          isSubmitting={isDeleting}
          onClose={() => {
            if (!isDeleting) setServiceToDelete(null);
          }}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}
    </div>
  );
};
