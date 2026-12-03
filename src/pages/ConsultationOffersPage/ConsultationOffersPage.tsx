import "./ConsultationOffersPage.scss";
import { ConsultationCard } from "./components/ConsultationCard";
import { ConsultationReasonModal } from "./components/ConsultationReasonModal";
import { OfferCard } from "./components/OfferCard";
import { ReviewModal } from "./components/ReviewModal";
import {
  MENU_ITEMS,
  type ConsultationStatusFilter,
  type OfferStatusFilter,
} from "./consts";
import { useConsultationOffersPage } from "./useConsultationOffersPage";
import type { ConsultationOffer } from "../../api/consultationOffers";
import { SidebarMenu } from "../../components/navigation/SidebarMenu/SidebarMenu";
import { SubTabsMenu } from "../../components/navigation/SubTabsMenu/SubTabsMenu";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useMediaQuery } from "../../hooks/useMediaQuery";

const getCounterpartId = (offer: ConsultationOffer, userId?: number) =>
  offer.mentor_id === userId ? offer.mentee_id : offer.mentor_id;

export const ConsultationOffersPage = () => {
  const isCompactTabs = useMediaQuery("(max-width: 600px)");
  const {
    activeSection,
    activeTab,
    actionId,
    consultationDirectionItems,
    consultationStatusFilter,
    currentUserId,
    directionItems,
    effectiveConsultationTab,
    error,
    handleAcceptOffer,
    handleCancel,
    handleConduct,
    handleConfirm,
    handleDispute,
    handleReasonConfirm,
    handleRejectOffer,
    handleReview,
    handleReviewSubmit,
    handleSessionsChange,
    isMentor,
    isLoading,
    isReviewing,
    offerActionId,
    offerStatusFilter,
    profiles,
    reasonTarget,
    reviewTarget,
    reviewedConsultationIds,
    setActiveConsultationTab,
    setActiveSection,
    setActiveTab,
    setConsultationStatusFilter,
    setOfferStatusFilter,
    setReasonTarget,
    setReviewTarget,
    visibleConsultations,
    visibleOffers,
  } = useConsultationOffersPage();

  const activeSectionLabel =
    MENU_ITEMS.find(({ id }) => id === activeSection)?.label ??
    "Консультации и предложения";
  const pageTitle = isCompactTabs
    ? activeSectionLabel
    : "Консультации и предложения";

  return (
    <div className="profile">
      <div className="container">
        <div className="profile__layout">
          <SidebarMenu
            ariaLabel="Разделы предложений и консультаций"
            navAriaLabel="Навигация по предложениям и консультациям"
            items={MENU_ITEMS}
            activeId={activeSection}
            onSelect={setActiveSection}
          />

          <div className="profile__main">
            <section className="consultation-offers">
              <div className="consultation-offers__head">
                <TitleElem level={1} className="consultation-offers__title">
                  {pageTitle}
                </TitleElem>

                <label className="consultation-offers__filter">
                  <span>Статус</span>
                  {activeSection === "offers" ? (
                    <select
                      value={offerStatusFilter}
                      onChange={(event) =>
                        setOfferStatusFilter(
                          event.target.value as OfferStatusFilter,
                        )
                      }
                    >
                      <option value="all">Все</option>
                      <option value="pending">Ожидает ответа</option>
                      <option value="rejected">Отклонено</option>
                    </select>
                  ) : (
                    <select
                      value={consultationStatusFilter}
                      onChange={(event) =>
                        setConsultationStatusFilter(
                          event.target.value as ConsultationStatusFilter,
                        )
                      }
                    >
                      <option value="all">Все</option>
                      <option value="active">Активна</option>
                      <option value="completed">Выполнена</option>
                      <option value="cancelled">Отменена</option>
                      <option value="disputed">Оспорена</option>
                    </select>
                  )}
                </label>
              </div>

              {activeSection === "offers" && isMentor && (
                <SubTabsMenu
                  ariaLabel="Направление предложений"
                  items={directionItems}
                  activeId={activeTab}
                  onSelect={setActiveTab}
                />
              )}

              {activeSection === "consultations" &&
                consultationDirectionItems.length > 1 && (
                  <SubTabsMenu
                    ariaLabel="Направление консультаций"
                    items={consultationDirectionItems}
                    activeId={effectiveConsultationTab}
                    onSelect={setActiveConsultationTab}
                  />
                )}

              {isLoading ? (
                <DescriptionElem className="consultation-offers__state">
                  Загрузка…
                </DescriptionElem>
              ) : error ? (
                <DescriptionElem className="consultation-offers__state">
                  {error}
                </DescriptionElem>
              ) : activeSection === "offers" ? (
                visibleOffers.length === 0 ? (
                  <DescriptionElem className="consultation-offers__state">
                    Предложений пока нет.
                  </DescriptionElem>
                ) : (
                  <div className="consultation-offers__list">
                    {visibleOffers.map((offer) => {
                      const counterpartId =
                        activeTab === "sent"
                          ? offer.mentee_id
                          : offer.mentor_id;

                      return (
                        <OfferCard
                          key={offer.id}
                          offer={offer}
                          counterpart={profiles[counterpartId]}
                          counterpartId={counterpartId}
                          currentUserId={currentUserId}
                          isBusy={offerActionId === offer.id}
                          onAccept={handleAcceptOffer}
                          onReject={handleRejectOffer}
                        />
                      );
                    })}
                  </div>
                )
              ) : visibleConsultations.length === 0 ? (
                <DescriptionElem className="consultation-offers__state">
                  Консультаций пока нет.
                </DescriptionElem>
              ) : (
                <div className="consultation-offers__list">
                  {visibleConsultations.map((consultation) => {
                    const counterpartId = getCounterpartId(
                      consultation.offer,
                      currentUserId,
                    );

                    return (
                      <ConsultationCard
                        key={consultation.id}
                        consultation={consultation}
                        counterpart={profiles[counterpartId]}
                        counterpartId={counterpartId}
                        currentUserId={currentUserId}
                        actionId={actionId}
                        isReviewed={reviewedConsultationIds.has(
                          consultation.id,
                        )}
                        onConduct={(item) => void handleConduct(item)}
                        onConfirm={(item) => void handleConfirm(item)}
                        onDispute={handleDispute}
                        onCancel={handleCancel}
                        onReview={handleReview}
                        onSessionsChange={handleSessionsChange}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {reasonTarget && (
        <ConsultationReasonModal
          mode={reasonTarget.mode}
          isSubmitting={actionId === reasonTarget.consultation.id}
          onClose={() => setReasonTarget(null)}
          onConfirm={(reason) => void handleReasonConfirm(reason)}
        />
      )}

      {reviewTarget && (
        <ReviewModal
          isSubmitting={isReviewing}
          onClose={() => setReviewTarget(null)}
          onSubmit={(rating, text) => void handleReviewSubmit(rating, text)}
        />
      )}
    </div>
  );
};
