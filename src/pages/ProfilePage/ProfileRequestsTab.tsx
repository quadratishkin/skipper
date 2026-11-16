import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { ROUTES } from "../../constants/routes";
import {
  deleteMenteeRequest,
  getMenteeRequests,
  type MenteeRequest,
} from "../../data/MenteeRequestsData";
import { useAuth } from "../../hooks/useAuth";
import { MenteeRequestsTab } from "../../modules/MenteeRequests";

export const ProfileRequestsTab = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<MenteeRequest[]>(() =>
    user ? getMenteeRequests(user.id) : [],
  );

  const handleDelete = (requestId: string) => {
    if (!user) return;

    if (!window.confirm("Удалить заявку?")) return;

    deleteMenteeRequest(user.id, requestId);
    setRequests((prev) => prev.filter((request) => request.id !== requestId));
    toast.success("Заявка удалена");
  };

  return (
    <MenteeRequestsTab
      requests={requests}
      onCreate={() => navigate(ROUTES.createRequest)}
      onEdit={(requestId) => navigate(ROUTES.editRequest(requestId))}
      onDelete={handleDelete}
    />
  );
};
