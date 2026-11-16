import { useState } from "react";
import { toast } from "sonner";

import { DeleteAccountModal } from "./DeleteAccountModal";
import { setAccessToken } from "../../../api/token";
import { DeleteButton } from "../../../components/ui/FormButtons";
import { DescriptionElem } from "../../../components/ui/TextElem/Description/DescriptionElem";
import { TitleElem } from "../../../components/ui/TextElem/Title/TitleElem";
import { useAuth } from "../../../hooks/useAuth";
import "./DeleteAccount.scss";

export const DeleteAccountSection = () => {
  const { setUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDeleted = () => {
    setAccessToken(null);
    setUser(null);
    toast.success("Аккаунт удалён");
  };

  return (
    <>
      <section className="profile-danger" aria-label="Удаление аккаунта">
        <div className="profile-danger__info">
          <TitleElem level={2} className="profile-danger__title">
            Удаление аккаунта
          </TitleElem>

          <DescriptionElem className="profile-danger__text">
            Аккаунт будет отключён, а все активные сессии завершены. Это
            действие нельзя отменить.
          </DescriptionElem>
        </div>

        <DeleteButton
          className="profile-danger__button"
          onClick={() => setIsModalOpen(true)}
        >
          Удалить аккаунт
        </DeleteButton>
      </section>

      {isModalOpen && (
        <DeleteAccountModal
          onClose={() => setIsModalOpen(false)}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
};
