import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ApiError } from "../../api/ApiError";
import {
  deleteAuthSession,
  getAuthSessions,
  getLogoutAllErrorMessage,
  getSessionDeleteErrorMessage,
  getSessionsErrorMessage,
  logoutAllSessions,
  type AuthSession,
} from "../../api/sessions";
import { setAccessToken } from "../../api/token";
import { ConfirmModal } from "../../components/ui/ConfirmModal/ConfirmModal";
import {
  DeleteButton,
  MainActiveButton,
} from "../../components/ui/FormButtons";
import { DescriptionElem } from "../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../components/ui/TextElem/Title/TitleElem";
import { useAuth } from "../../hooks/useAuth";
import { formatDateTime } from "../../utils/formatters";
import "./SessionsSection.scss";

const getDeviceLabel = (device: string) => device || "Неизвестное устройство";

export const SessionsSection = () => {
  const { setUser } = useAuth();
  const [sessions, setSessions] = useState<AuthSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    | { type: "logout-all" }
    | { type: "delete-session"; session: AuthSession }
    | null
  >(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    const loadSessions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const items = await getAuthSessions();

        if (!isCancelled) setSessions(items);
      } catch (loadError) {
        if (!isCancelled) setError(getSessionsErrorMessage(loadError));
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadSessions();

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleLogoutAll = () => {
    setConfirmAction({ type: "logout-all" });
  };

  const handleDelete = (session: AuthSession) => {
    setConfirmAction({ type: "delete-session", session });
  };

  const handleConfirmLogoutAll = async () => {
    setIsLoggingOutAll(true);

    try {
      await logoutAllSessions();
      setAccessToken(null);
      setUser(null);
      toast.success("Все сессии завершены");
      setConfirmAction(null);
    } catch (logoutError) {
      toast.error(getLogoutAllErrorMessage(logoutError));
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (confirmAction?.type !== "delete-session") return;

    const { session } = confirmAction;

    setDeletingId(session.id);

    try {
      await deleteAuthSession(session.id);

      if (session.is_current) {
        setAccessToken(null);
        setUser(null);
        toast.success("Текущая сессия завершена");
        setConfirmAction(null);
        return;
      }

      setSessions((prev) => prev.filter((item) => item.id !== session.id));
      toast.success("Сессия завершена");
      setConfirmAction(null);
    } catch (deleteError) {
      // При обновлении access-токена ID текущей сессии может измениться.
      if (
        deleteError instanceof ApiError &&
        deleteError.code === "session_not_found"
      ) {
        setReloadKey((prev) => prev + 1);
        toast.info("Сессия уже завершена. Список сессий обновлён.");
        setConfirmAction(null);
        return;
      }

      toast.error(getSessionDeleteErrorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  const handleConfirmAction = () => {
    if (confirmAction?.type === "logout-all") {
      void handleConfirmLogoutAll();
      return;
    }

    void handleConfirmDelete();
  };

  const isConfirmSubmitting =
    confirmAction?.type === "logout-all"
      ? isLoggingOutAll
      : confirmAction?.type === "delete-session" &&
        deletingId === confirmAction.session.id;

  return (
    <div className="profile-tab-content">
      <div className="profile-page-head profile-page-head--with-action">
        <TitleElem level={1} className="profile-page-head__title">
          Устройства и сеансы
        </TitleElem>

        <DeleteButton
          className="profile-sessions__logout-all"
          onClick={handleLogoutAll}
          disabled={isLoggingOutAll || deletingId !== null}
        >
          {isLoggingOutAll ? "Завершаем..." : "Выйти со всех устройств"}
        </DeleteButton>
      </div>

      <section className="profile-sessions" aria-label="Активные сессии">
        {isLoading && (
          <div
            className="profile-sessions__state"
            role="status"
            aria-live="polite"
          >
            <DescriptionElem className="profile-sessions__state-text">
              Загрузка сессий…
            </DescriptionElem>
          </div>
        )}

        {!isLoading && error && (
          <div className="profile-sessions__state" role="alert">
            <DescriptionElem className="profile-sessions__state-text">
              {error}
            </DescriptionElem>
            <MainActiveButton onClick={handleRetry}>Повторить</MainActiveButton>
          </div>
        )}

        {!isLoading && !error && sessions.length === 0 && (
          <div className="profile-sessions__state">
            <DescriptionElem className="profile-sessions__state-text">
              Активных сессий нет. Здесь появятся устройства, с которых выполнен
              вход.
            </DescriptionElem>
          </div>
        )}

        {!isLoading && !error && sessions.length > 0 && (
          <div className="profile-sessions__list">
            {sessions.map((session) => (
              <article
                className={`session-card${
                  session.is_current ? " session-card--current" : ""
                }`}
                key={session.id}
              >
                <div className="session-card__info">
                  <div className="session-card__head">
                    <TitleElem level={2} className="session-card__device">
                      {getDeviceLabel(session.device)}
                    </TitleElem>

                    {session.is_current && (
                      <span className="session-card__current">
                        Текущая сессия
                      </span>
                    )}
                  </div>

                  <dl className="session-card__meta">
                    <div className="session-card__meta-item">
                      <dt>Последняя активность</dt>
                      <dd>{formatDateTime(session.last_used_at)}</dd>
                    </div>
                    <div className="session-card__meta-item">
                      <dt>Создана</dt>
                      <dd>{formatDateTime(session.created_at)}</dd>
                    </div>
                    <div className="session-card__meta-item">
                      <dt>Истекает</dt>
                      <dd>{formatDateTime(session.expires_at)}</dd>
                    </div>
                  </dl>
                </div>

                <DeleteButton
                  className="session-card__action"
                  onClick={() => handleDelete(session)}
                  disabled={deletingId !== null || isLoggingOutAll}
                  aria-label={`Завершить сессию: ${getDeviceLabel(session.device)}`}
                >
                  {deletingId === session.id ? "Завершение..." : "Завершить"}
                </DeleteButton>
              </article>
            ))}
          </div>
        )}
      </section>

      {confirmAction && (
        <ConfirmModal
          title={
            confirmAction.type === "logout-all"
              ? "Завершить все сессии?"
              : confirmAction.session.is_current
                ? "Завершить текущую сессию?"
                : "Завершить сессию?"
          }
          description={
            confirmAction.type === "logout-all"
              ? "Для продолжения работы потребуется войти снова."
              : confirmAction.session.is_current
                ? "Для продолжения работы потребуется войти снова."
                : getDeviceLabel(confirmAction.session.device)
          }
          confirmLabel={
            confirmAction.type === "logout-all" ? "Завершить все" : "Завершить"
          }
          pendingLabel="Завершаем..."
          tone="danger"
          isSubmitting={Boolean(isConfirmSubmitting)}
          onClose={() => {
            if (!isConfirmSubmitting) setConfirmAction(null);
          }}
          onConfirm={handleConfirmAction}
        />
      )}
    </div>
  );
};
