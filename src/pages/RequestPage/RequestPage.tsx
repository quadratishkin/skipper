import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import { getApiErrorMessage } from "../../api/apiErrorMessage";
import {
  deleteHelpRequest,
  getHelpRequest,
  updateHelpRequest,
  type HelpRequest,
} from "../../api/helpRequests";
import { ConfirmModal } from "../../components/ui/ConfirmModal/ConfirmModal";
import {
  DeleteButton,
  EditButton,
  ExtraButton,
  MainActiveButton,
} from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../hooks/useAuth";
import {
  formatCurrency,
  formatDate,
  formatPersonName,
} from "../../utils/formatters";
import "./RequestPage.scss";

export const RequestPage = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const numericRequestId = Number(requestId);
  const [request, setRequest] = useState<HelpRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"delete" | "close" | null>(
    null,
  );

  useEffect(() => {
    let isCancelled = false;

    const loadRequest = async () => {
      if (!Number.isInteger(numericRequestId) || numericRequestId <= 0) {
        setError("Некорректный ID заявки");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const loadedRequest = await getHelpRequest(numericRequestId);

        if (!isCancelled) setRequest(loadedRequest);
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getApiErrorMessage(requestError, "Не удалось загрузить заявку"),
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void loadRequest();

    return () => {
      isCancelled = true;
    };
  }, [numericRequestId]);

  const handleDelete = () => {
    if (!request) return;

    setConfirmAction("delete");
  };

  const handleClose = () => {
    if (!request) return;

    setConfirmAction("close");
  };

  const handleConfirmAction = async () => {
    if (!request || !confirmAction || isActionPending) return;

    setIsActionPending(true);

    try {
      if (confirmAction === "delete") {
        await deleteHelpRequest(request.id);
        toast.success("Заявка удалена");
        navigate(ROUTES.requests);
        return;
      }

      setRequest(await updateHelpRequest(request.id, { status: "closed" }));
      toast.success("Заявка закрыта");
      setConfirmAction(null);
    } catch (requestError) {
      toast.error(
        getApiErrorMessage(
          requestError,
          confirmAction === "delete"
            ? "Не удалось удалить заявку"
            : "Не удалось закрыть заявку",
        ),
      );
    } finally {
      setIsActionPending(false);
    }
  };

  if (isLoading) {
    return (
      <section className="request-page">
        <div className="container">
          <div className="request-page__wrapper">
            <DescriptionElem>Загрузка заявки…</DescriptionElem>
          </div>
        </div>
      </section>
    );
  }

  if (error || !request) {
    return (
      <section className="request-page">
        <div className="container">
          <div className="request-page__wrapper">
            <TitleElem level={1} className="request-page__title">
              {error ?? "Заявка не найдена"}
            </TitleElem>
            <div className="request-page__actions">
              <MainActiveButton onClick={() => navigate(ROUTES.requests)}>
                К заявкам
              </MainActiveButton>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const isAuthor = user?.id === request.author.id;
  const authorName =
    formatPersonName(request.author.name, request.author.last_name) ||
    "Пользователь Skipper";

  return (
    <>
      <section className="request-page">
        <div className="container">
          <div className="request-page__wrapper">
            <TitleElem level={1} className="request-page__title">
              {request.title}
            </TitleElem>

            <div className="request-body">
              <div className="request-body__meta">
                <span
                  className={`request-body__status request-body__status--${request.status}`}
                >
                  {request.status === "open" ? "Открыта" : "Закрыта"}
                </span>
                <span>{request.industry?.name ?? "Отрасль не указана"}</span>
                <span>
                  Бюджет:{" "}
                  {request.budget === null
                    ? "не указан"
                    : `до ${formatCurrency(request.budget)}`}
                </span>
                {request.deadline && (
                  <span>Дедлайн: {formatDate(request.deadline)}</span>
                )}
              </div>

              <DescriptionElem className="request-body__description">
                {request.description}
              </DescriptionElem>

              <span className="request-body__created">
                Автор:{" "}
                <Link
                  className="request-body__author"
                  to={ROUTES.userProfile(request.author.id)}
                >
                  {authorName}
                </Link>{" "}
                · Создана {formatDate(request.created_at)}
              </span>
            </div>

            <div className="request-page__actions">
              {isAuthor && (
                <>
                  {request.status === "open" && (
                    <EditButton
                      onClick={() =>
                        navigate(ROUTES.editRequest(String(request.id)))
                      }
                    >
                      Редактировать
                    </EditButton>
                  )}

                  {request.status === "open" && (
                    <ExtraButton
                      onClick={handleClose}
                      disabled={isActionPending}
                    >
                      Закрыть заявку
                    </ExtraButton>
                  )}

                  <DeleteButton
                    onClick={handleDelete}
                    disabled={isActionPending}
                  >
                    Удалить
                  </DeleteButton>
                </>
              )}

              {!isAuthor && (
                <MainActiveButton
                  onClick={() =>
                    navigate(ROUTES.userProfile(request.author.id))
                  }
                >
                  Открыть профиль автора
                </MainActiveButton>
              )}
            </div>
          </div>
        </div>
      </section>

      {confirmAction && (
        <ConfirmModal
          title={
            confirmAction === "delete" ? "Удалить заявку?" : "Закрыть заявку?"
          }
          description={
            confirmAction === "delete"
              ? "Заявка будет удалена без возможности восстановления."
              : "Повторно открыть заявку нельзя."
          }
          confirmLabel={
            confirmAction === "delete" ? "Удалить" : "Закрыть заявку"
          }
          pendingLabel={
            confirmAction === "delete" ? "Удаление..." : "Закрываем..."
          }
          tone={confirmAction === "delete" ? "danger" : "primary"}
          isSubmitting={isActionPending}
          onClose={() => {
            if (!isActionPending) setConfirmAction(null);
          }}
          onConfirm={() => void handleConfirmAction()}
        />
      )}
    </>
  );
};
