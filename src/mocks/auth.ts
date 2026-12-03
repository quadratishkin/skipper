import { MOCK_CURRENT_USER_ID, role } from "./config";
import type { User } from "../api/auth";

const MOCK_USER: Omit<User, "role"> = {
  id: MOCK_CURRENT_USER_ID,
  name: "Иван",
  last_name: "Иванов",
  date_of_birth: "2004-05-17",
  email: "ivan@example.com",
  phone_number: "+79991234567",
};

export const getMockUser = (): User => ({ ...MOCK_USER, role });
